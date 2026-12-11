/**
 * Contratos compartilhados do fallback mockado do GovOne.
 *
 * Os dados que circulam entre backend, LLM e fallback (CitizenData, Demand,
 * ConversationState) são Schemas do Effect: a mesma definição gera a
 * interface TypeScript e o validador usado ao receber um contexto externo.
 */
import { Schema } from "effect";

export const DemandStatus = Schema.Literals([
  "WAITING_INFORMATION",
  "FORWARDED",
  "HUMAN_REVIEW",
]);
export type DemandStatus = typeof DemandStatus.Type;

/** Campos de sim/não, perguntados na triagem. */
export const BooleanFieldKey = Schema.Literals([
  "publicArea",
  "fallRisk",
  "powerLineContact",
]);
export type BooleanFieldKey = typeof BooleanFieldKey.Type;

/** Campos que o fallback sabe coletar. */
export const FieldKey = Schema.Literals([
  "name",
  "document",
  "address",
  "addressReference",
  "description",
  "justification",
  "photos",
  "publicArea",
  "fallRisk",
  "powerLineContact",
  "treeIdentification",
]);
export type FieldKey = typeof FieldKey.Type;

/** Dados reaproveitados entre todas as demandas da mesma sessão. */
export const CitizenData = Schema.Struct({
  /** Nome do solicitante. */
  name: Schema.optionalKey(Schema.String),
  /** CPF ou CNPJ de demonstração (ex.: CPF-DEMO-001). */
  document: Schema.optionalKey(Schema.String),
  /** Logradouro, bairro e cidade da ocorrência. */
  address: Schema.optionalKey(Schema.String),
  /** Número ou ponto de referência da ocorrência. */
  addressReference: Schema.optionalKey(Schema.String),
});
export interface CitizenData extends Schema.Schema.Type<typeof CitizenData> {}

/** Informações coletadas para uma demanda específica. */
export const CollectedFields = Schema.Struct({
  ...CitizenData.fields,
  /** Descrição da ocorrência (tapa-buraco, drenagem). */
  description: Schema.optionalKey(Schema.String),
  /** Justificativa da poda. */
  justification: Schema.optionalKey(Schema.String),
  /** Identificadores de fotografias simuladas (ex.: FOTO-DEMO-01). */
  photos: Schema.optionalKey(Schema.Array(Schema.String)),
  /** Triagem da poda: a árvore está em área pública? */
  publicArea: Schema.optionalKey(Schema.Boolean),
  /** Triagem da poda: existe risco de queda? */
  fallRisk: Schema.optionalKey(Schema.Boolean),
  /** Triagem da poda: existe contato com a rede elétrica? */
  powerLineContact: Schema.optionalKey(Schema.Boolean),
  /** Identificação da árvore, quando informada. */
  treeIdentification: Schema.optionalKey(Schema.String),
});
export interface CollectedFields
  extends Schema.Schema.Type<typeof CollectedFields> {}

export const Demand = Schema.Struct({
  id: Schema.String,
  serviceId: Schema.String,
  serviceName: Schema.String,
  department: Schema.String,
  collectedFields: CollectedFields,
  missingFields: Schema.Array(FieldKey),
  status: DemandStatus,
  /** Protocolo simulado; null enquanto a demanda não foi encaminhada. */
  protocol: Schema.NullOr(Schema.String),
  /** Fonte oficial do serviço; null para demandas não identificadas. */
  sourceUrl: Schema.NullOr(Schema.String),
  /** Motivo do status, quando houver (ex.: triagem humana). */
  statusReason: Schema.optionalKey(Schema.String),
});
export interface Demand extends Schema.Schema.Type<typeof Demand> {}

export const ProtocolRecord = Schema.Struct({
  protocol: Schema.String,
  demandId: Schema.String,
  serviceId: Schema.String,
  serviceName: Schema.String,
  department: Schema.String,
});
export interface ProtocolRecord
  extends Schema.Schema.Type<typeof ProtocolRecord> {}

const NonNegativeInt = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0));

export const ConversationState = Schema.Struct({
  sessionId: Schema.String,
  /** Quantidade de mensagens já processadas na sessão. */
  turn: NonNegativeInt,
  citizen: CitizenData,
  demands: Schema.Array(Demand),
  protocols: Schema.Array(ProtocolRecord),
  /** Perguntas de sim/não da última resposta, para interpretar "sim"/"não". */
  pendingQuestions: Schema.Array(Schema.Array(BooleanFieldKey)),
  /** Mensagens seguidas sem nenhum serviço identificado. */
  unrecognizedMessages: NonNegativeInt,
});
export interface ConversationState
  extends Schema.Schema.Type<typeof ConversationState> {}

export interface OrchestratorResponse {
  readonly sessionId: string;
  readonly message: string;
  readonly source: "mock";
  readonly demands: ReadonlyArray<Demand>;
  readonly missingFields: ReadonlyArray<FieldKey>;
  readonly protocols: ReadonlyArray<ProtocolRecord>;
  readonly state: ConversationState;
}

/** Frase da mensagem do cidadão, já higienizada. */
export interface Sentence {
  readonly text: string;
  /** Texto em minúsculas, sem acentos e sem pontuação (exceto ":"). */
  readonly normalized: string;
  /** Orações normalizadas (separadas por vírgula, "e", "mas"...). */
  readonly clauses: ReadonlyArray<string>;
  readonly isQuestion: boolean;
  /** Sim/não dado logo após uma pergunta: "Risco de queda? Não." */
  readonly answer?: boolean;
}

export type ValidationResult =
  | { readonly status: "READY" }
  | {
      readonly status: "WAITING_INFORMATION";
      readonly missingFields: ReadonlyArray<FieldKey>;
      /** Texto específico para pedir um campo pendente. */
      readonly prompts?: Partial<Record<FieldKey, string>>;
    }
  | {
      readonly status: "HUMAN_REVIEW";
      /** Motivo registrado na demanda. */
      readonly reason: string;
      /** Aviso apresentado ao cidadão. */
      readonly message: string;
    };

export interface ValidationInput {
  readonly fields: CollectedFields;
  /** Campos obrigatórios ainda não preenchidos. */
  readonly missingFields: ReadonlyArray<FieldKey>;
  /** Regra padrão: completa quando nenhum campo obrigatório falta. */
  readonly byRequiredFields: ValidationResult;
}

/** Pergunta de sim/não da triagem; pode cobrir mais de um campo. */
export interface FieldQuestion {
  readonly fields: ReadonlyArray<BooleanFieldKey>;
  readonly text: string;
}

/** Contrato implementado por cada caso de atendimento em cases/. */
export interface ServiceDefinition {
  readonly id: string;
  readonly name: string;
  readonly department: string;
  /** Área citada na resposta, com o artigo: "à infraestrutura urbana". */
  readonly topic: string;
  readonly sourceUrl: string;
  readonly keywords: ReadonlyArray<string>;
  /** Variações aceitas, aplicadas ao texto normalizado (sem acentos). */
  readonly patterns: ReadonlyArray<RegExp>;
  readonly requiredFields: ReadonlyArray<FieldKey>;
  readonly optionalFields: ReadonlyArray<FieldKey>;
  /** Campo que recebe o relato livre do cidadão. */
  readonly descriptionField: "description" | "justification";
  /** Perguntas de triagem (sim/não), feitas antes da lista de pendências. */
  readonly questions?: ReadonlyArray<FieldQuestion>;
  /** Textos próprios do serviço para pedir campos pendentes. */
  readonly fieldPrompts?: Partial<Record<FieldKey, string>>;
  /** Extração determinística dos campos específicos do serviço. */
  readonly extractFields?: (
    sentences: ReadonlyArray<Sentence>,
  ) => CollectedFields;
  /** Regras específicas de validação. */
  readonly validate: (input: ValidationInput) => ValidationResult;
}
