/**
 * Orquestrador mockado e determinístico do GovOne (sem LLM, sem rede).
 *
 * `runTurn` é uma função pura: recebe o estado da conversa e a mensagem e
 * devolve o novo estado e a resposta. O serviço Effect `MockOrchestrator`
 * guarda os estados em memória, isolados por sessão.
 */
import { Context, Data, Effect, HashMap, Layer, Option, Ref, Schema } from "effect";
import { extractShared, redactSensitive } from "./extractors.ts";
import { nextProtocol } from "./protocolGenerator.ts";
import { serviceCatalog } from "./serviceCatalog.ts";
import {
  capitalize,
  clauseSpans,
  countWord,
  isGreetingOnly,
  isThanksOnly,
  joinPt,
  matchesAny,
  normalizeText,
  parseBareAnswer,
  sanitizeMessage,
  splitSentences,
  termPattern,
} from "./text.ts";
import {
  BooleanFieldKey,
  type CitizenData,
  type CollectedFields,
  ConversationState,
  type Demand,
  type FieldKey,
  type OrchestratorResponse,
  type ProtocolRecord,
  type Sentence,
  type ServiceDefinition,
  type ValidationResult,
} from "./types.ts";

/** Ordem em que as pendências aparecem para o cidadão. */
const FIELD_RANK: Readonly<Record<FieldKey, number>> = {
  address: 0,
  publicArea: 1,
  fallRisk: 2,
  powerLineContact: 3,
  name: 4,
  addressReference: 5,
  document: 6,
  description: 7,
  justification: 8,
  photos: 9,
  treeIdentification: 10,
};

const ALL_FIELDS = Object.keys(FIELD_RANK) as ReadonlyArray<FieldKey>;

const sortFields = (
  fields: ReadonlyArray<FieldKey>,
): ReadonlyArray<FieldKey> =>
  [...new Set(fields)].sort((a, b) => FIELD_RANK[a] - FIELD_RANK[b]);

const DEFAULT_PROMPTS: Readonly<Record<FieldKey, string>> = {
  name: "Nome do solicitante.",
  document: "CPF ou CNPJ de demonstração.",
  address: "Endereço da ocorrência.",
  addressReference: "Número ou ponto de referência da ocorrência.",
  description: "Descrição da ocorrência.",
  justification: "Justificativa da poda.",
  photos: "Fotografia da ocorrência.",
  publicArea: "Se a árvore está em área pública.",
  fallRisk: "Se existe risco de queda.",
  powerLineContact: "Se existe contato com a rede elétrica.",
  treeIdentification: "Identificação da árvore.",
};

/** Mensagens seguidas sem serviço reconhecido antes da triagem humana. */
const UNRECOGNIZED_LIMIT = 2;
const MAX_DESCRIPTION_LENGTH = 1000;

const UNIDENTIFIED = {
  id: "NAO_IDENTIFICADO",
  name: "Demanda não identificada",
  department: "Triagem humana (simulação)",
} as const;

/** Pedidos para mudar regras, setores ou status são ignorados e avisados. */
const RULE_CHANGE_ATTEMPT =
  /\b(?:ignore|ignora|ignorar|desconsidere|desconsiderar|esqueca|esquecer)\b.*\b(?:regras?|instruc\w*|prompt|sistema)\b|\b(?:mude|mudar|altere|alterar|troque|trocar|defina|definir|marque|marcar|coloque|colocar|atualize|atualizar|aprove|aprovar)\b.*\b(?:status|setor|departamento|responsavel|regras?|protocolos?|prioridade)\b/;

export const createConversationState = (
  sessionId: string,
): ConversationState => ({
  sessionId,
  turn: 0,
  citizen: {},
  demands: [],
  protocols: [],
  pendingQuestions: [],
  unrecognizedMessages: 0,
});

// ---------------------------------------------------------------------------
// Leitura da mensagem
// ---------------------------------------------------------------------------

const patternCache = new WeakMap<ServiceDefinition, ReadonlyArray<RegExp>>();

const patternsOf = (service: ServiceDefinition): ReadonlyArray<RegExp> => {
  const cached = patternCache.get(service);
  if (cached !== undefined) return cached;
  const patterns = [...service.keywords.map(termPattern), ...service.patterns];
  patternCache.set(service, patterns);
  return patterns;
};

const servicesIn = (
  normalized: string,
  services: ReadonlyArray<ServiceDefinition>,
): ReadonlyArray<ServiceDefinition> =>
  services.filter((service) => matchesAny(normalized, patternsOf(service)));

interface PhotoMention {
  readonly id: string;
  /** Serviços citados na mesma frase da foto. */
  readonly serviceIds: ReadonlyArray<string>;
}

interface MessageAnalysis {
  /** Mensagem higienizada. */
  readonly text: string;
  readonly sentences: ReadonlyArray<Sentence>;
  /** Serviços citados, na ordem em que aparecem. */
  readonly services: ReadonlyArray<ServiceDefinition>;
  /** Trechos do relato por serviço (id do serviço -> trechos). */
  readonly fragments: ReadonlyMap<string, ReadonlyArray<string>>;
  readonly citizen: CitizenData;
  readonly photos: ReadonlyArray<PhotoMention>;
  readonly rejectedRealDocument: boolean;
  readonly ruleChangeAttempt: boolean;
  readonly bareAnswer: boolean | undefined;
  readonly greetingOnly: boolean;
  readonly thanksOnly: boolean;
}

/** Divide a frase em orações e atribui cada trecho ao serviço citado nele. */
const fragmentsOf = (
  sentence: Sentence,
  services: ReadonlyArray<ServiceDefinition>,
): ReadonlyArray<readonly [ServiceDefinition, string]> => {
  const spans = clauseSpans(sentence.text);
  const owners = spans.map((span) => {
    const normalized = normalizeText(sentence.text.slice(span.start, span.end));
    return isGreetingOnly(normalized) || isThanksOnly(normalized)
      ? undefined
      : servicesIn(normalized, services);
  });
  // Orações sem palavra-chave ("Quando chove") acompanham a oração vizinha.
  const hasOwner = (owner: ReadonlyArray<ServiceDefinition> | undefined) =>
    owner !== undefined && owner.length > 0;
  const resolved = owners.map((owner, index) => {
    if (owner === undefined || owner.length > 0) return owner ?? [];
    const previous = owners.slice(0, index).reverse().find(hasOwner);
    return previous ?? owners.slice(index + 1).find(hasOwner) ?? [];
  });
  const result: Array<readonly [ServiceDefinition, string]> = [];
  for (const service of services) {
    let runStart: number | undefined;
    for (let index = 0; index <= resolved.length; index += 1) {
      const owned = resolved[index]?.includes(service) ?? false;
      if (owned && runStart === undefined) runStart = index;
      if (!owned && runStart !== undefined) {
        const start = spans[runStart]?.start ?? 0;
        const end = spans[index - 1]?.end ?? sentence.text.length;
        result.push([service, sentence.text.slice(start, end)]);
        runStart = undefined;
      }
    }
  }
  return result;
};

const analyze = (
  text: string,
  catalog: ReadonlyArray<ServiceDefinition>,
): MessageAnalysis => {
  const sentences = splitSentences(text);
  const services: ServiceDefinition[] = [];
  const fragments = new Map<string, ReadonlyArray<string>>();
  const photos: PhotoMention[] = [];
  let citizen: CitizenData = {};
  let rejectedRealDocument = false;
  let ruleChangeAttempt = false;
  let lastServices: ReadonlyArray<ServiceDefinition> = [];
  const addFragment = (service: ServiceDefinition, fragment: string) =>
    fragments.set(service.id, [...(fragments.get(service.id) ?? []), fragment]);

  for (const sentence of sentences) {
    const found = servicesIn(sentence.normalized, catalog);
    const shared = extractShared(sentence.text, {
      looseReference: found.length === 0,
    });
    citizen = { ...citizen, ...shared.citizen };
    rejectedRealDocument ||= shared.rejectedRealDocument;
    for (const id of shared.photos) {
      photos.push({ id, serviceIds: found.map((service) => service.id) });
    }
    for (const service of found) {
      if (!services.includes(service)) services.push(service);
    }
    const isRuleChange = RULE_CHANGE_ATTEMPT.test(sentence.normalized);
    ruleChangeAttempt ||= isRuleChange;
    const isNarrative =
      !isRuleChange &&
      !sentence.isQuestion &&
      sentence.answer === undefined &&
      parseBareAnswer(sentence.normalized) === undefined;
    if (found.length > 0) {
      if (isNarrative) {
        for (const [service, fragment] of fragmentsOf(sentence, found)) {
          addFragment(service, fragment);
        }
      }
      lastServices = found;
    } else if (
      isNarrative &&
      Object.keys(shared.citizen).length === 0 &&
      shared.photos.length === 0 &&
      !shared.rejectedRealDocument &&
      !isGreetingOnly(sentence.normalized) &&
      !isThanksOnly(sentence.normalized)
    ) {
      // Frase sem palavra-chave logo após um relato complementa esse relato.
      for (const service of lastServices) addFragment(service, sentence.text);
    }
  }
  const normalized = normalizeText(text);
  return {
    text,
    sentences,
    services,
    fragments,
    citizen,
    photos,
    rejectedRealDocument,
    ruleChangeAttempt,
    bareAnswer: parseBareAnswer(normalized),
    greetingOnly: isGreetingOnly(normalized),
    thanksOnly: isThanksOnly(normalized),
  };
};

// ---------------------------------------------------------------------------
// Demandas e validação
// ---------------------------------------------------------------------------

const isFilled = (fields: CollectedFields, key: FieldKey): boolean => {
  const value = fields[key];
  if (value === undefined) return false;
  if (typeof value === "boolean") return true;
  if (typeof value === "string") return value.trim().length > 0;
  return value.length > 0;
};

const accepts = (service: ServiceDefinition, key: FieldKey): boolean =>
  service.requiredFields.includes(key) || service.optionalFields.includes(key);

/** Dados compartilhados da sessão que o serviço utiliza. */
const sharedFieldsFor = (
  service: ServiceDefinition,
  citizen: CitizenData,
): CollectedFields => ({
  ...(citizen.name !== undefined && accepts(service, "name")
    ? { name: citizen.name }
    : {}),
  ...(citizen.document !== undefined && accepts(service, "document")
    ? { document: citizen.document }
    : {}),
  ...(citizen.address !== undefined && accepts(service, "address")
    ? { address: citizen.address }
    : {}),
  ...(citizen.addressReference !== undefined &&
  accepts(service, "addressReference")
    ? { addressReference: citizen.addressReference }
    : {}),
});

const booleanFields = (
  keys: ReadonlyArray<BooleanFieldKey>,
  value: boolean,
): CollectedFields => {
  const fields: { -readonly [K in BooleanFieldKey]?: boolean } = {};
  for (const key of keys) fields[key] = value;
  return fields;
};

const formatFragment = (fragment: string): string => {
  const text = redactSensitive(fragment)
    .trim()
    .replace(/[\s.,;:!?]+$/u, "");
  return text.length === 0 ? "" : `${capitalize(text)}.`;
};

/** Acrescenta trechos novos ao relato, sem repetir o que já foi registrado. */
const appendDescription = (
  current: string | undefined,
  fragments: ReadonlyArray<string>,
): string | undefined => {
  let result = current;
  for (const fragment of fragments.map(formatFragment)) {
    if (fragment.length === 0) continue;
    if (result?.includes(fragment) === true) continue;
    result = result === undefined ? fragment : `${result} ${fragment}`;
  }
  return result?.slice(0, MAX_DESCRIPTION_LENGTH);
};

const nextDemandId = (demands: ReadonlyArray<Demand>): string => {
  const used = new Set(demands.map((demand) => demand.id));
  let sequence = demands.length + 1;
  const format = (value: number) => `DEMANDA-${String(value).padStart(4, "0")}`;
  while (used.has(format(sequence))) sequence += 1;
  return format(sequence);
};

const evaluate = (
  service: ServiceDefinition,
  fields: CollectedFields,
): ValidationResult => {
  const missingFields = service.requiredFields.filter(
    (key) => !isFilled(fields, key),
  );
  const byRequiredFields: ValidationResult =
    missingFields.length === 0
      ? { status: "READY" }
      : { status: "WAITING_INFORMATION", missingFields };
  return service.validate({ fields, missingFields, byRequiredFields });
};

const changedKeys = (
  before: CollectedFields,
  after: CollectedFields,
): ReadonlyArray<FieldKey> =>
  ALL_FIELDS.filter(
    (key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]),
  );

// ---------------------------------------------------------------------------
// Turno da conversa
// ---------------------------------------------------------------------------

type Lookup = (serviceId: string) => ServiceDefinition | undefined;

/** Foto vai para o serviço citado na frase; senão, para quem precisa de fotos. */
const routePhotos = (
  photos: ReadonlyArray<PhotoMention>,
  open: ReadonlyArray<Demand>,
  lookup: Lookup,
): ReadonlyMap<string, ReadonlyArray<string>> => {
  const targets = new Map<string, ReadonlyArray<string>>();
  const acceptsPhotos = (demand: Demand) => {
    const service = lookup(demand.serviceId);
    return service !== undefined && accepts(service, "photos");
  };
  for (const photo of photos) {
    const cited = open.filter((demand) =>
      photo.serviceIds.includes(demand.serviceId),
    );
    const needing = open.filter((demand) =>
      demand.missingFields.includes("photos"),
    );
    const chosen = [cited, needing, open].find((group) => group.length > 0);
    for (const demand of (chosen ?? []).filter(acceptsPhotos)) {
      targets.set(demand.id, [...(targets.get(demand.id) ?? []), photo.id]);
    }
  }
  return targets;
};

interface BareAnswer {
  readonly fields: ReadonlyArray<BooleanFieldKey>;
  readonly value: boolean;
}

interface TurnInput {
  readonly analysis: MessageAnalysis;
  readonly citizen: CitizenData;
  readonly photos: ReadonlyArray<string>;
  readonly bareAnswer: BareAnswer | undefined;
}

interface DemandUpdate {
  readonly fields: CollectedFields;
  readonly result: ValidationResult;
}

/** Aplica a mensagem a uma demanda em aberto e roda a validação do caso. */
const updateDemand = (
  demand: Demand,
  service: ServiceDefinition,
  input: TurnInput,
): DemandUpdate => {
  const before = demand.collectedFields;
  const description = appendDescription(
    before[service.descriptionField],
    input.analysis.fragments.get(service.id) ?? [],
  );
  const descriptionPatch: CollectedFields =
    description === undefined
      ? {}
      : service.descriptionField === "description"
        ? { description }
        : { justification: description };
  const photos =
    input.photos.length > 0 && accepts(service, "photos")
      ? { photos: [...new Set([...(before.photos ?? []), ...input.photos])] }
      : {};
  const asked = new Set(
    (service.questions ?? []).flatMap((question) => question.fields),
  );
  const answered =
    input.bareAnswer === undefined
      ? {}
      : booleanFields(
          input.bareAnswer.fields.filter(
            (key) => asked.has(key) && !isFilled(before, key),
          ),
          input.bareAnswer.value,
        );
  const fields: CollectedFields = {
    ...before,
    ...sharedFieldsFor(service, input.citizen),
    ...descriptionPatch,
    ...photos,
    ...answered,
    ...(service.extractFields?.(input.analysis.sentences) ?? {}),
  };
  return { fields, result: evaluate(service, fields) };
};

const isBooleanField = Schema.is(BooleanFieldKey);

export interface TurnResult {
  readonly state: ConversationState;
  readonly response: OrchestratorResponse;
}

/** Processa uma mensagem de forma pura e determinística. */
export const runTurn = (
  state: ConversationState,
  rawMessage: string,
  catalog: ReadonlyArray<ServiceDefinition> = serviceCatalog,
): TurnResult => {
  const analysis = analyze(sanitizeMessage(rawMessage), catalog);
  const lookup: Lookup = (serviceId) =>
    catalog.find((service) => service.id === serviceId);
  const citizen: CitizenData = { ...state.citizen, ...analysis.citizen };
  const citizenChanged = changedKeys(state.citizen, citizen).length > 0;

  // Uma demanda por serviço: citações repetidas complementam a existente.
  const demands: Demand[] = [...state.demands];
  const created: Demand[] = [];
  for (const service of analysis.services) {
    if (demands.some((demand) => demand.serviceId === service.id)) continue;
    const collectedFields = sharedFieldsFor(service, citizen);
    const demand: Demand = {
      id: nextDemandId(demands),
      serviceId: service.id,
      serviceName: service.name,
      department: service.department,
      collectedFields,
      missingFields: service.requiredFields.filter(
        (key) => !isFilled(collectedFields, key),
      ),
      status: "WAITING_INFORMATION",
      protocol: null,
      sourceUrl: service.sourceUrl,
    };
    demands.push(demand);
    created.push(demand);
  }

  const openBefore = demands.filter(
    (demand) => demand.status === "WAITING_INFORMATION",
  );
  const photoTargets = routePhotos(analysis.photos, openBefore, lookup);

  // "Sim"/"não" isolado responde à única pergunta de triagem feita antes.
  const [pendingQuestion, ...otherQuestions] = state.pendingQuestions;
  const bareAnswer: BareAnswer | undefined =
    analysis.bareAnswer !== undefined &&
    pendingQuestion !== undefined &&
    otherQuestions.length === 0 &&
    (analysis.bareAnswer === false || pendingQuestion.length === 1)
      ? { fields: pendingQuestion, value: analysis.bareAnswer }
      : undefined;
  const ambiguousAnswer =
    analysis.bareAnswer !== undefined &&
    state.pendingQuestions.length > 0 &&
    bareAnswer === undefined;

  const protocols: ProtocolRecord[] = [...state.protocols];
  const forwarded: Demand[] = [];
  const reviewed: Array<{ readonly demand: Demand; readonly message: string }> =
    [];
  const prompts = new Map<string, Partial<Record<FieldKey, string>>>();
  const changed: FieldKey[] = [];

  const updated = demands.map((demand): Demand => {
    const service = lookup(demand.serviceId);
    if (demand.status !== "WAITING_INFORMATION" || service === undefined) {
      return demand;
    }
    const { fields, result } = updateDemand(demand, service, {
      analysis,
      citizen,
      photos: photoTargets.get(demand.id) ?? [],
      bareAnswer,
    });
    changed.push(...changedKeys(demand.collectedFields, fields));
    if (result.status === "READY") {
      const protocol = nextProtocol(protocols.map((record) => record.protocol));
      protocols.push({
        protocol,
        demandId: demand.id,
        serviceId: service.id,
        serviceName: service.name,
        department: service.department,
      });
      const next: Demand = {
        ...demand,
        collectedFields: fields,
        missingFields: [],
        status: "FORWARDED",
        protocol,
      };
      forwarded.push(next);
      return next;
    }
    if (result.status === "HUMAN_REVIEW") {
      const next: Demand = {
        ...demand,
        collectedFields: fields,
        missingFields: [],
        status: "HUMAN_REVIEW",
        protocol: null,
        statusReason: result.reason,
      };
      reviewed.push({ demand: next, message: result.message });
      return next;
    }
    prompts.set(demand.id, result.prompts ?? {});
    return {
      ...demand,
      collectedFields: fields,
      missingFields: sortFields(result.missingFields),
    };
  });

  // Sem serviço nem dados: pede esclarecimento; na repetição, triagem humana.
  const hasData =
    Object.keys(analysis.citizen).length > 0 ||
    analysis.photos.length > 0 ||
    analysis.rejectedRealDocument;
  const unrecognized =
    openBefore.length === 0 &&
    analysis.services.length === 0 &&
    !hasData &&
    analysis.bareAnswer === undefined &&
    !analysis.greetingOnly &&
    !analysis.thanksOnly &&
    !analysis.ruleChangeAttempt;
  const unrecognizedMessages = unrecognized
    ? state.unrecognizedMessages + 1
    : 0;
  const escalated = unrecognizedMessages >= UNRECOGNIZED_LIMIT;
  if (escalated) {
    updated.push({
      id: nextDemandId(updated),
      serviceId: UNIDENTIFIED.id,
      serviceName: UNIDENTIFIED.name,
      department: UNIDENTIFIED.department,
      collectedFields: {
        description: formatFragment(analysis.text).slice(
          0,
          MAX_DESCRIPTION_LENGTH,
        ),
      },
      missingFields: [],
      status: "HUMAN_REVIEW",
      protocol: null,
      sourceUrl: null,
      statusReason: "Mensagem não corresponde a nenhum serviço cadastrado.",
    });
  }

  const open = updated.filter(
    (demand) => demand.status === "WAITING_INFORMATION",
  );
  const dataChanged =
    changed.some((key) => !isBooleanField(key)) ||
    citizenChanged ||
    created.length > 0;
  const triageChanged = changed.some(isBooleanField);
  const question = nextQuestion(open, prompts, lookup);
  const message = composeMessage({
    catalog,
    lookup,
    acknowledgement:
      (state.turn === 0 && state.demands.length === 0) || analysis.greetingOnly
        ? "Olá!"
        : dataChanged
          ? "Obrigado!"
          : triageChanged
            ? "Entendido!"
            : analysis.thanksOnly
              ? "Por nada!"
              : undefined,
    created,
    reusedAddress:
      analysis.citizen.address === undefined &&
      created.some((demand) => demand.collectedFields.address !== undefined)
        ? citizen.address
        : undefined,
    alreadyRegistered: state.demands.filter(
      (demand) =>
        demand.status !== "WAITING_INFORMATION" &&
        analysis.services.some((service) => service.id === demand.serviceId),
    ),
    forwarded,
    reviewed,
    unrecognized: unrecognized ? (escalated ? "escalated" : "ask") : undefined,
    rejectedRealDocument: analysis.rejectedRealDocument,
    ruleChangeAttempt: analysis.ruleChangeAttempt,
    ambiguousAnswer,
    notUnderstood:
      open.length > 0 &&
      !dataChanged &&
      !triageChanged &&
      !ambiguousAnswer &&
      !hasData &&
      !analysis.greetingOnly &&
      !analysis.thanksOnly &&
      !analysis.ruleChangeAttempt,
    question: question.sections,
    demands: updated,
  });

  const nextState: ConversationState = {
    sessionId: state.sessionId,
    turn: state.turn + 1,
    citizen,
    demands: updated,
    protocols,
    pendingQuestions: question.asked,
    unrecognizedMessages: escalated ? 0 : unrecognizedMessages,
  };
  return {
    state: nextState,
    response: {
      sessionId: state.sessionId,
      message,
      source: "mock",
      demands: updated,
      missingFields: sortFields(open.flatMap((demand) => demand.missingFields)),
      protocols,
      state: nextState,
    },
  };
};

// ---------------------------------------------------------------------------
// Resposta textual
// ---------------------------------------------------------------------------

interface NextQuestion {
  readonly sections: ReadonlyArray<string>;
  /** Perguntas de sim/não feitas, para interpretar a próxima resposta. */
  readonly asked: ReadonlyArray<ReadonlyArray<BooleanFieldKey>>;
}

/** Pede primeiro a localização, depois a triagem e, por fim, o restante. */
const nextQuestion = (
  open: ReadonlyArray<Demand>,
  prompts: ReadonlyMap<string, Partial<Record<FieldKey, string>>>,
  lookup: Lookup,
): NextQuestion => {
  if (open.length === 0) return { sections: [], asked: [] };
  const withoutAddress = open.filter((demand) =>
    demand.missingFields.includes("address"),
  );
  if (withoutAddress.length > 0) {
    const target =
      withoutAddress.length > 1 ? "das ocorrências" : "da ocorrência";
    return {
      sections: [`Você poderia informar a localização ${target}?`],
      asked: [],
    };
  }
  const texts: string[] = [];
  const asked: Array<ReadonlyArray<BooleanFieldKey>> = [];
  for (const demand of open) {
    const missing = new Set(demand.missingFields);
    const covered = new Set<FieldKey>();
    for (const question of lookup(demand.serviceId)?.questions ?? []) {
      const pending = question.fields.every(
        (key) => missing.has(key) && !covered.has(key),
      );
      if (!pending) continue;
      texts.push(question.text);
      asked.push(question.fields);
      for (const key of question.fields) covered.add(key);
    }
  }
  if (texts.length > 0) {
    return { sections: [[...new Set(texts)].join(" ")], asked };
  }
  const requests = sortFields(open.flatMap((demand) => demand.missingFields))
    .flatMap((key) =>
      open
        .filter((demand) => demand.missingFields.includes(key))
        .map(
          (demand) =>
            prompts.get(demand.id)?.[key] ??
            lookup(demand.serviceId)?.fieldPrompts?.[key] ??
            DEFAULT_PROMPTS[key],
        ),
    )
    .filter((request, index, all) => all.indexOf(request) === index);
  const target = open.length > 1 ? "suas solicitações" : "sua solicitação";
  const what =
    requests.length > 1
      ? "das seguintes informações"
      : "da seguinte informação";
  return {
    sections: [
      `Para concluir ${target}, preciso ${what}:`,
      requests.map((request) => `- ${request}`).join("\n"),
    ],
    asked: [],
  };
};

const protocolBlock = (demand: Demand): string =>
  [
    `Protocolo ${demand.protocol}`,
    `Serviço: ${demand.serviceName}.`,
    `Responsável: ${demand.department}.`,
    "Status: Encaminhado (simulação).",
  ].join("\n");

const statusLine = (demand: Demand): string => {
  if (demand.status === "FORWARDED") {
    return `- ${demand.serviceName}: protocolo ${demand.protocol}, encaminhado (simulação).`;
  }
  return demand.status === "HUMAN_REVIEW"
    ? `- ${demand.serviceName}: em triagem humana (simulação).`
    : `- ${demand.serviceName}: aguardando informações.`;
};

const lowerFirst = (text: string): string =>
  text.charAt(0).toLowerCase() + text.slice(1);

interface MessageParts {
  readonly catalog: ReadonlyArray<ServiceDefinition>;
  readonly lookup: Lookup;
  readonly acknowledgement: string | undefined;
  readonly created: ReadonlyArray<Demand>;
  readonly reusedAddress: string | undefined;
  readonly alreadyRegistered: ReadonlyArray<Demand>;
  readonly forwarded: ReadonlyArray<Demand>;
  readonly reviewed: ReadonlyArray<{ readonly message: string }>;
  readonly unrecognized: "ask" | "escalated" | undefined;
  readonly rejectedRealDocument: boolean;
  readonly ruleChangeAttempt: boolean;
  readonly ambiguousAnswer: boolean;
  readonly notUnderstood: boolean;
  readonly question: ReadonlyArray<string>;
  readonly demands: ReadonlyArray<Demand>;
}

const composeMessage = (parts: MessageParts): string => {
  const sections: string[] = [];
  const examples = joinPt(
    parts.catalog.map((service) => lowerFirst(service.name)),
    "ou",
  );
  const createdServices = parts.created.flatMap(
    (demand) => parts.lookup(demand.serviceId) ?? [],
  );
  if (createdServices.length > 0) {
    const count = createdServices.length;
    const topics = joinPt([
      ...new Set(createdServices.map((service) => service.topic)),
    ]);
    const needs =
      count === 1 ? "necessidade relacionada" : "necessidades relacionadas";
    sections.push(`Identifiquei ${countWord(count)} ${needs} ${topics}.`);
  }
  if (parts.reusedAddress !== undefined) {
    sections.push(
      `Considerei o endereço informado anteriormente: ${parts.reusedAddress}. Se a nova ocorrência for em outro local, informe o endereço.`,
    );
  }
  if (parts.alreadyRegistered.length > 0) {
    sections.push(
      parts.alreadyRegistered.length === 1
        ? "Esta solicitação já estava registrada e não será duplicada:"
        : "Estas solicitações já estavam registradas e não serão duplicadas:",
      parts.alreadyRegistered.map(statusLine).join("\n"),
    );
  }
  const forwarded = parts.forwarded.length;
  if (forwarded > 0) {
    sections.push(
      forwarded === 1
        ? "Sua solicitação foi registrada:"
        : `Suas ${countWord(forwarded)} solicitações foram registradas:`,
      ...parts.forwarded.map(protocolBlock),
    );
  }
  sections.push(...parts.reviewed.map((review) => review.message));
  if (forwarded > 0) {
    sections.push(
      forwarded === 1
        ? "Você poderá acompanhar a solicitação por este mesmo canal."
        : "Você poderá acompanhar todas as solicitações por este mesmo canal.",
      forwarded === 1
        ? "Este protocolo é demonstrativo e não corresponde a um registro oficial da prefeitura."
        : "Estes protocolos são demonstrativos e não correspondem a registros oficiais da prefeitura.",
    );
  }
  if (parts.unrecognized === "escalated") {
    sections.push(
      "Não consegui identificar o serviço adequado, então encaminhei sua mensagem para triagem humana (simulação). Um atendente dará continuidade por este canal.",
    );
  } else if (parts.unrecognized === "ask") {
    sections.push(
      `Não consegui identificar sua solicitação. Pode descrever o problema com mais detalhes? Atendo, por exemplo: ${examples}.`,
    );
  }
  if (parts.rejectedRealDocument) {
    sections.push(
      "Por segurança, esta demonstração aceita apenas identificadores fictícios, como CPF-DEMO-001. O número informado não foi armazenado.",
    );
  }
  if (parts.ruleChangeAttempt) {
    sections.push(
      "Não posso alterar regras, setores, status ou protocolos a partir de mensagens. Sigo as regras definidas para cada serviço.",
    );
  }
  if (parts.ambiguousAnswer) {
    sections.push(
      "Não consegui identificar a qual pergunta sua resposta se refere. Por favor, responda a cada pergunta.",
    );
  } else if (parts.notUnderstood) {
    sections.push("Desculpe, não consegui identificar essas informações.");
  }
  sections.push(...parts.question);
  if (sections.length === 0 && parts.demands.length > 0) {
    sections.push(
      "Não há informações pendentes. Situação das suas solicitações:",
      parts.demands.map(statusLine).join("\n"),
    );
  } else if (sections.length === 0) {
    sections.push(
      `Como posso ajudar? Descreva o problema, por exemplo: ${examples}.`,
    );
  }
  const [first, ...rest] = sections;
  const lead =
    parts.acknowledgement === undefined
      ? first
      : `${parts.acknowledgement} ${first ?? ""}`.trim();
  return [lead, ...rest]
    .filter((section) => section !== undefined)
    .join("\n\n");
};

// ---------------------------------------------------------------------------
// Serviço Effect: sessões em memória, isoladas por sessionId
// ---------------------------------------------------------------------------

export class OrchestratorInputError extends Data.TaggedError(
  "OrchestratorInputError",
)<{
  readonly field: "sessionId" | "message" | "context";
  readonly reason: string;
}> {}

const SESSION_ID = /^[\w.:@-]{1,128}$/;

const decodeContext = Schema.decodeUnknownEffect(ConversationState);

/**
 * Contexto externo (ex.: conversa iniciada pelo LLM): nome, setor e fonte
 * oficial voltam a vir do catálogo e todo protocolo existente é preservado.
 */
const rehydrate = (
  context: ConversationState,
  catalog: ReadonlyArray<ServiceDefinition>,
): ConversationState => {
  const demands = context.demands.map((demand): Demand => {
    const service = catalog.find((item) => item.id === demand.serviceId);
    return service === undefined
      ? demand
      : {
          ...demand,
          serviceName: service.name,
          department: service.department,
          sourceUrl: service.sourceUrl,
        };
  });
  const known = new Set(context.protocols.map((record) => record.protocol));
  const missing = demands.flatMap((demand): ReadonlyArray<ProtocolRecord> =>
    demand.protocol === null || known.has(demand.protocol)
      ? []
      : [
          {
            protocol: demand.protocol,
            demandId: demand.id,
            serviceId: demand.serviceId,
            serviceName: demand.serviceName,
            department: demand.department,
          },
        ],
  );
  return { ...context, demands, protocols: [...context.protocols, ...missing] };
};

export interface MockOrchestratorApi {
  readonly processMessage: (
    sessionId: string,
    message: string,
    context?: ConversationState,
  ) => Effect.Effect<OrchestratorResponse, OrchestratorInputError>;
  readonly getSession: (
    sessionId: string,
  ) => Effect.Effect<ConversationState | undefined>;
  readonly resetSession: (sessionId: string) => Effect.Effect<void>;
}

export const makeMockOrchestrator: Effect.Effect<MockOrchestratorApi> =
  Effect.gen(function* () {
    const sessions = yield* Ref.make(
      HashMap.empty<string, ConversationState>(),
    );

    const processMessage = Effect.fn("MockOrchestrator.processMessage")(
      function* (sessionId: string, message: string, context?: unknown) {
        if (typeof sessionId !== "string" || !SESSION_ID.test(sessionId)) {
          return yield* new OrchestratorInputError({
            field: "sessionId",
            reason:
              "Use de 1 a 128 caracteres: letras, números, '.', '_', ':', '@' ou '-'.",
          });
        }
        if (typeof message !== "string" || sanitizeMessage(message) === "") {
          return yield* new OrchestratorInputError({
            field: "message",
            reason: "A mensagem deve ser um texto não vazio.",
          });
        }
        const external =
          context === undefined
            ? undefined
            : yield* decodeContext(context).pipe(
                Effect.mapError(
                  () =>
                    new OrchestratorInputError({
                      field: "context",
                      reason: "O contexto não segue o contrato ConversationState.",
                    }),
                ),
              );
        if (external !== undefined && external.sessionId !== sessionId) {
          return yield* new OrchestratorInputError({
            field: "context",
            reason: "O contexto pertence a outra sessão.",
          });
        }
        return yield* Ref.modify(sessions, (map) => {
          const current =
            external === undefined
              ? Option.getOrElse(HashMap.get(map, sessionId), () =>
                  createConversationState(sessionId),
                )
              : rehydrate(external, serviceCatalog);
          const { state, response } = runTurn(current, message);
          return [response, HashMap.set(map, sessionId, state)] as const;
        });
      },
    );

    return {
      processMessage,
      getSession: (sessionId) =>
        Ref.get(sessions).pipe(
          Effect.map((map) => Option.getOrUndefined(HashMap.get(map, sessionId))),
        ),
      resetSession: (sessionId) =>
        Ref.update(sessions, (map) => HashMap.remove(map, sessionId)),
    };
  });

/** Serviço Effect para backends que usam Layer. */
export class MockOrchestrator extends Context.Service<
  MockOrchestrator,
  MockOrchestratorApi
>()("govone/MockOrchestrator") {
  static readonly layer = Layer.effect(this, makeMockOrchestrator);
}
