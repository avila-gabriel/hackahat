/**
 * Extração determinística dos campos compartilhados entre os serviços:
 * nome, documento de demonstração, endereço, ponto de referência e fotos.
 * Trabalha sobre uma frase por vez, no texto original (com acentos).
 */
import type { CitizenData } from "./types.ts";

export interface SharedExtraction {
  readonly citizen: CitizenData;
  readonly photos: ReadonlyArray<string>;
  /** A frase continha um CPF/CNPJ com formato real, que foi descartado. */
  readonly rejectedRealDocument: boolean;
}

const NAME_PATTERNS = [
  /\b(?:nome(?:\s+do\s+solicitante)?|solicitante)\s*[:\-–]\s*([^\n.;,!?]+)/iu,
  /\b(?:meu nome (?:é|e)|me chamo|chamo-me)\s+([^\n.;,!?]+)/iu,
  /\b[Ss]ou (?:o|a)\s+(\p{Lu}[\p{L}'-]+(?:\s+(?:d[aeo]s?\s+)?\p{Lu}[\p{L}'-]+)*)/u,
];
const NAME_TAIL =
  /\s+(?:e\s+)?(?:cpf|cnpj|fotos?|ponto|endere[cç]o|telefone|moro|resido)\b.*$/iu;

const DEMO_DOCUMENT = /\b((?:CPF|CNPJ)-DEMO-[A-Z0-9]+(?:-[A-Z0-9]+)*)\b/i;
const REAL_DOCUMENT =
  /\b(?:\d{3}\.?\d{3}\.?\d{3}-?\d{2}|\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2})\b/g;

const PHOTO_ID = /\bFOTO-[A-Z0-9]+(?:-[A-Z0-9]+)*\b/gi;

const STREET_TYPE =
  /(?<!\p{L})(?:rua|r\.|avenida|av\.|av|travessa|tv\.|servid[aã]o|rodovia|rod\.|estrada|alameda|al\.|pra[cç]a|largo|beco|ladeira)\s+/giu;
const ADDRESS_PART_START =
  /^(?:[\p{Lu}\d]|n[º°]|n\.|n[uú]mero|bairro|km|cep|apto|bloco|casa|lote)/u;
const ADDRESS_PART_CUT =
  /\s+(?:e|que|onde|perto|pr[oó]xim[oa]s?|em frente|ao lado|na esquina|esquina|tem|há|está|fica)\s.*$/iu;
const ADDRESS_NUMBER =
  /(?:,\s*|\bn[º°o]?\.?\s*|\bn[uú]mero\s+)(\d{1,5}[A-Za-z]?)\b/iu;

const REFERENCE_LABEL =
  /\b(?:ponto\s+de\s+refer[eê]ncia|refer[eê]ncia)(?:\s+da\s+ocorr[eê]ncia)?\s*[:\-–]?\s*([^\n.;!?]+)/iu;
const REFERENCE_PHRASE =
  /\b((?:bem\s+)?(?:pr[oó]xim[oa]\s+(?:a|ao|à|aos|às|de|do|da|dos|das)|perto\s+(?:de|do|da|dos|das)|em\s+frente\s+(?:a|ao|à|de|do|da)|ao\s+lado\s+(?:de|do|da)|na\s+esquina\s+(?:com|de|da|do)|esquina\s+com|atr[aá]s\s+(?:de|do|da))\s+[^\n.,;!?]+)/iu;
const NUMBER_LABEL =
  /\b(?:n[uú]mero|n[º°])\s*(?:é\s*)?[:-]?\s*(\d{1,5}[A-Za-z]?)\b/iu;
const NEGATED_BEFORE = /\b(?:n[aã]o|sem)\b[^.]*$/iu;

const MAX_VALUE_LENGTH = 150;

const clean = (value: string): string =>
  value
    .replace(/\s+/g, " ")
    .replace(/^[\s:,\-–]+|[\s.,;:!?\-–]+$/g, "")
    .slice(0, MAX_VALUE_LENGTH)
    .trim();

const extractName = (sentence: string): string | undefined => {
  for (const pattern of NAME_PATTERNS) {
    const raw = pattern.exec(sentence)?.[1];
    if (raw === undefined) continue;
    const value = clean(raw.replace(NAME_TAIL, ""));
    if (/\p{L}/u.test(value) && value.length <= 80) return value;
  }
  return undefined;
};

/** "Rua João Pio Duarte Silva, Córrego Grande, Florianópolis" (nome próprio após o tipo de via). */
const extractAddress = (sentence: string): string | undefined => {
  for (const match of sentence.matchAll(STREET_TYPE)) {
    const index = match.index ?? 0;
    const name = sentence
      .slice(index + match[0].length)
      .replace(/^(?:d[aeo]s?|de)\s+/iu, "");
    // "Minha rua está cheia de buracos" não é endereço.
    if (!/^[\p{Lu}\d]/u.test(name)) continue;
    const parts: string[] = [];
    for (const part of sentence.slice(index).split(/\s*[,;]\s*/)) {
      const trimmed = part.trim();
      if (parts.length > 0 && !ADDRESS_PART_START.test(trimmed)) break;
      const cut = trimmed.replace(ADDRESS_PART_CUT, "");
      parts.push(cut);
      if (cut !== trimmed) break;
    }
    const value = clean(parts.join(", "));
    if (value.length > 0) return value;
  }
  return undefined;
};

const extractReference = (
  sentence: string,
  address: string | undefined,
  looseReference: boolean,
): string | undefined => {
  const label = REFERENCE_LABEL.exec(sentence);
  if (
    label?.[1] !== undefined &&
    !NEGATED_BEFORE.test(sentence.slice(0, label.index))
  ) {
    const value = clean(label[1]);
    if (value.length > 0) return value;
  }
  if (!looseReference && address === undefined) return undefined;
  const phrase = REFERENCE_PHRASE.exec(sentence)?.[1];
  if (phrase !== undefined) return clean(phrase);
  const number =
    (address === undefined ? undefined : ADDRESS_NUMBER.exec(address)?.[1]) ??
    NUMBER_LABEL.exec(sentence)?.[1];
  return number === undefined ? undefined : `nº ${number}`;
};

export const hasRealDocument = (text: string): boolean =>
  text.search(REAL_DOCUMENT) >= 0;

/** Remove CPFs/CNPJs com formato real de textos livres antes de armazená-los. */
export const redactSensitive = (text: string): string =>
  text.replace(REAL_DOCUMENT, "[documento removido]");

/**
 * Extrai os campos compartilhados de uma frase. `looseReference` permite
 * aceitar "próximo ao mercado" como referência mesmo sem endereço na frase
 * (usado quando a frase não descreve um problema).
 */
export const extractShared = (
  sentence: string,
  options: { readonly looseReference: boolean },
): SharedExtraction => {
  const name = extractName(sentence);
  const document = DEMO_DOCUMENT.exec(sentence)?.[1]?.toUpperCase();
  const address = extractAddress(sentence);
  const addressReference = extractReference(
    sentence,
    address,
    options.looseReference,
  );
  return {
    citizen: {
      ...(name === undefined ? {} : { name }),
      ...(document === undefined ? {} : { document }),
      ...(address === undefined ? {} : { address }),
      ...(addressReference === undefined ? {} : { addressReference }),
    },
    photos: [...sentence.matchAll(PHOTO_ID)].map((match) =>
      match[0].toUpperCase(),
    ),
    rejectedRealDocument: hasRealDocument(sentence),
  };
};
