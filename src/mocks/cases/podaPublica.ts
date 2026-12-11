/**
 * Caso 3 — Poda de árvores em área pública (FLORAM/DILIC).
 * Fonte oficial: https://servicos.floripa.sc.gov.br/atendimento/servico-info/254
 *
 * Os requisitos abaixo são os considerados no MVP; ajuste as listas depois
 * de conferir a fonte oficial.
 */
import { capitalize, countWord, findPolarities } from "../text.ts";
import type {
  CollectedFields,
  FieldKey,
  Sentence,
  ServiceDefinition,
  ValidationResult,
} from "../types.ts";

export const PODA_PUBLICA_ID = "PODA_PUBLICA";

/** Quantidade mínima de fotografias simuladas distintas. */
export const MIN_DISTINCT_PHOTOS = 2;

export const podaPublicaRequiredFields: ReadonlyArray<FieldKey> = [
  "document",
  "address",
  "addressReference",
  "justification",
  "photos",
];

/** Triagem do GovOne: precisa de resposta antes de abrir o protocolo. */
export const podaPublicaTriageFields: ReadonlyArray<FieldKey> = [
  "publicArea",
  "fallRisk",
  "powerLineContact",
];

/** Identificação da árvore é pedida quando possível; o nome é reaproveitado. */
export const podaPublicaOptionalFields: ReadonlyArray<FieldKey> = [
  "treeIdentification",
  "name",
];

const PUBLIC_PLACE =
  "(?:calcada|passeio|via publica|area publica|espaco publico|praca|canteiro|parque|rua|avenida)";

// Expressões aplicadas a cada oração normalizada (minúscula, sem acentos).
const PUBLIC_AREA = new RegExp(
  [
    `\\b(?:esta|estao|fica|ficam|plantadas?|localizadas?|situadas?)\\s+(?:na|no|em|numa|num)\\s+(?:uma\\s+|um\\s+)?${PUBLIC_PLACE}\\b`,
    `\\barvores?\\s+(?:da|na|no|do|em)\\s+(?:uma\\s+)?${PUBLIC_PLACE}\\b`,
    "\\b(?:area|via|calcada|praca|espaco)\\s+publica\\b",
    "\\b(?:e|esta|fica)\\s+(?:em\\s+)?(?:area\\s+)?publica\\b",
    "\\bda prefeitura\\b",
  ].join("|"),
);

const PRIVATE_AREA = new RegExp(
  [
    "\\b(?:area|propriedade|terreno|lote|imovel|quintal|jardim|condominio|residencia|casa)\\s+(?:privad[ao]s?|particular(?:es)?)\\b",
    "\\b(?:no|na|dentro do|dentro da|em)\\s+(?:meu|minha|nosso|nossa|um|uma)\\s+(?:quintal|terreno|lote|jardim|condominio|casa|propriedade|residencia)\\b",
    "\\b(?:e|esta|fica)\\s+(?:em\\s+)?(?:area\\s+)?(?:privada|particular)\\b",
    "\\b(?:do|da)\\s+vizinh[oa]s?\\b",
  ].join("|"),
);

const FALL_RISK =
  /\b(?:risco|perigo)\s+de\s+(?:queda|cair|tombar|desabar|despencar)\b|\b(?:pode|podendo|ameacando|ameaca|prestes a|vai|deve)\s+(?:cair|tombar|desabar|despencar)\b|\b(?:caindo|tombando|despencando)\b/;

const POWER_LINE_CONTACT =
  /\b(?:contato|encostando|encosta|encostam|encostad[oa]s?|tocando|toca|tocam|enroscad[oa]s?|enrolad[oa]s?|batendo|bate|batem|sobre|em cima d[oa]s?)\s+(?:(?:com|em|n[oa]s?|a|o|os|as)\s+)*(?:fios?|fiacao|rede eletrica|rede de energia|cabos?|poste|transformador)\b|\b(?:fios?|fiacao|rede eletrica)\s+(?:encostando|tocando|enroscad[oa]s?)\b/;

const AWAY_FROM_POWER_LINE =
  /\b(?:longe|afastad[oa]s?|distante)\s+(?:d[oa]s?\s+)?(?:fios?|fiacao|rede eletrica|rede|poste)\b/;

const TREE_ID_LABEL =
  /\b(?:identifica[cç][aã]o da [aá]rvore|placa da [aá]rvore|plaqueta|n[uú]mero da [aá]rvore|c[oó]digo da [aá]rvore)\s*[:\-–]?\s*([^\n.;,!?]{1,60})/iu;
const TREE_DEMO_ID = /\b(ARV(?:ORE)?-[A-Z0-9]+(?:-[A-Z0-9]+)*)\b/i;

/** Área privada prevalece; "não está em área pública" também conta como privada. */
const readPublicArea = (
  sentences: ReadonlyArray<Sentence>,
): boolean | undefined => {
  const privateArea = findPolarities(sentences, PRIVATE_AREA);
  if (privateArea.includes("affirmed")) return false;
  const publicArea = findPolarities(sentences, PUBLIC_AREA);
  if (publicArea.includes("affirmed")) return true;
  if (publicArea.includes("negated")) return false;
  if (privateArea.includes("negated")) return true;
  return undefined;
};

/**
 * Risco: "sem risco de queda" é false (informação dada, não ausente).
 * Afirmação ou dúvida prevalecem sobre a negação, por segurança.
 */
const readRisk = (
  sentences: ReadonlyArray<Sentence>,
  pattern: RegExp,
  safePattern?: RegExp,
): boolean | undefined => {
  const found = findPolarities(sentences, pattern);
  if (found.includes("affirmed") || found.includes("uncertain")) return true;
  if (found.includes("negated")) return false;
  if (
    safePattern !== undefined &&
    findPolarities(sentences, safePattern).includes("affirmed")
  ) {
    return false;
  }
  return undefined;
};

const readTreeIdentification = (
  sentences: ReadonlyArray<Sentence>,
): string | undefined => {
  for (const sentence of sentences) {
    const value =
      TREE_DEMO_ID.exec(sentence.text)?.[1]?.toUpperCase() ??
      TREE_ID_LABEL.exec(sentence.text)?.[1]?.trim();
    if (value !== undefined && value.length > 0) return value;
  }
  return undefined;
};

const extractFields = (sentences: ReadonlyArray<Sentence>): CollectedFields => {
  const publicArea = readPublicArea(sentences);
  const fallRisk = readRisk(sentences, FALL_RISK);
  const powerLineContact = readRisk(
    sentences,
    POWER_LINE_CONTACT,
    AWAY_FROM_POWER_LINE,
  );
  const treeIdentification = readTreeIdentification(sentences);
  return {
    ...(publicArea === undefined ? {} : { publicArea }),
    ...(fallRisk === undefined ? {} : { fallRisk }),
    ...(powerLineContact === undefined ? {} : { powerLineContact }),
    ...(treeIdentification === undefined ? {} : { treeIdentification }),
  };
};

const photoPrompt = (distinctPhotos: number): string => {
  const remaining = MIN_DISTINCT_PHOTOS - distinctPhotos;
  if (distinctPhotos === 0) {
    return `${capitalize(countWord(remaining))} fotografias da árvore.`;
  }
  return remaining === 1
    ? "Mais uma fotografia da árvore, diferente da já enviada."
    : `Mais ${countWord(remaining)} fotografias da árvore, diferentes das já enviadas.`;
};

const validate: ServiceDefinition["validate"] = ({
  fields,
  missingFields,
  byRequiredFields,
}): ValidationResult => {
  // Segurança primeiro: risco de queda ou rede elétrica vão para triagem humana.
  const risks = [
    ...(fields.fallRisk === true ? ["risco de queda"] : []),
    ...(fields.powerLineContact === true ? ["contato com a rede elétrica"] : []),
  ];
  if (risks.length > 0) {
    const reported = risks.join(" e ");
    return {
      status: "HUMAN_REVIEW",
      reason: `Cidadão informou ${reported}.`,
      message: `Como há ${reported}, a solicitação de poda foi encaminhada para triagem humana (simulação). Em caso de risco imediato, ligue para a Defesa Civil (199) ou para o Corpo de Bombeiros (193).`,
    };
  }
  // Poda pública não se aplica a árvore em área privada: sem protocolo.
  if (fields.publicArea === false) {
    return {
      status: "HUMAN_REVIEW",
      reason: "Árvore em área privada: não se aplica a poda em área pública.",
      message:
        "Como a árvore está em área privada, não abri protocolo de poda em área pública. Encaminhei o caso para triagem humana (simulação), que vai orientar sobre o procedimento adequado.",
    };
  }
  // Exige fotografias simuladas distintas (FOTO-DEMO-01 repetida conta uma vez).
  const distinctPhotos = new Set(fields.photos ?? []).size;
  if (distinctPhotos >= MIN_DISTINCT_PHOTOS) return byRequiredFields;
  return {
    status: "WAITING_INFORMATION",
    missingFields: missingFields.includes("photos")
      ? missingFields
      : [...missingFields, "photos"],
    prompts: { photos: photoPrompt(distinctPhotos) },
  };
};

export const podaPublica: ServiceDefinition = {
  id: PODA_PUBLICA_ID,
  name: "Poda de árvore em área pública",
  department: "FLORAM/DILIC",
  topic: "à arborização pública",
  sourceUrl: "https://servicos.floripa.sc.gov.br/atendimento/servico-info/254",
  keywords: [
    "árvore",
    "árvores",
    "galhos",
    "poda",
    "vegetação",
    "galhos obstruindo a calçada",
  ],
  // Variações sobre o texto normalizado (minúsculo e sem acentos).
  patterns: [
    /\barvor\w*/, // árvore, árvores
    /\bgalh(?:o|os|ada|adas)\b/,
    /\bpod(?:a|as|ar|ada|adas|agem)\b/, // poda, podar (não casa com "pode")
    /\bvegetac\w*/,
  ],
  requiredFields: [...podaPublicaRequiredFields, ...podaPublicaTriageFields],
  optionalFields: podaPublicaOptionalFields,
  descriptionField: "justification",
  questions: [
    { fields: ["publicArea"], text: "A árvore está em área pública?" },
    {
      fields: ["fallRisk", "powerLineContact"],
      text: "Existe risco de queda ou contato com a rede elétrica?",
    },
    { fields: ["fallRisk"], text: "Existe risco de queda?" },
    {
      fields: ["powerLineContact"],
      text: "Existe contato com a rede elétrica?",
    },
  ],
  fieldPrompts: { photos: "Duas fotografias da árvore." },
  extractFields,
  validate,
};
