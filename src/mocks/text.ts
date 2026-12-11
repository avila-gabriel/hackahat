/**
 * Utilitários de texto determinísticos: higienização, normalização,
 * divisão em frases/orações e leitura de afirmações e negações.
 */
import type { Sentence } from "./types.ts";

export const MAX_MESSAGE_LENGTH = 2000;

/** Remove caracteres invisíveis/de controle e limita o tamanho da mensagem. */
export const sanitizeMessage = (raw: string): string =>
  raw
    .normalize("NFC")
    .replace(/\p{Cf}/gu, "")
    .replace(/(?!\n)\p{Cc}/gu, " ")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .trim()
    .slice(0, MAX_MESSAGE_LENGTH);

/** Minúsculas, sem acentos; pontuação vira espaço (exceto ":"). */
export const normalizeText = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9:]+/g, " ")
    .replace(/\s*:\s*/g, ": ")
    .trim();

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Expressão que encontra o termo como palavra inteira no texto normalizado. */
export const termPattern = (term: string): RegExp =>
  new RegExp(`\\b${escapeRegExp(normalizeText(term))}\\b`);

/** `search` ignora `lastIndex`, então padrões compartilhados são seguros. */
export const matchesAny = (
  normalized: string,
  patterns: ReadonlyArray<RegExp>,
): boolean => patterns.some((pattern) => normalized.search(pattern) >= 0);

export interface Span {
  readonly start: number;
  readonly end: number;
}

const CLAUSE_SEPARATOR =
  /\s*[,;]\s*(?:(?:e|mas|porém|porem)\s+)?|\s+(?:e|mas|porém|porem)\s+/giu;

/** Posições das orações de uma frase (separadas por vírgula, "e", "mas"). */
export const clauseSpans = (text: string): ReadonlyArray<Span> => {
  const spans: Span[] = [];
  let start = 0;
  for (const match of text.matchAll(CLAUSE_SEPARATOR)) {
    const index = match.index ?? 0;
    spans.push({ start, end: index });
    start = index + match[0].length;
  }
  spans.push({ start, end: text.length });
  return spans.filter(
    (span) => text.slice(span.start, span.end).trim().length > 0,
  );
};

const ABBREVIATIONS = new Set([
  "av",
  "nº",
  "n°",
  "dr",
  "dra",
  "sr",
  "sra",
  "prof",
  "tv",
  "trav",
  "rod",
  "al",
  "pca",
  "esq",
  "apto",
  "ap",
  "bl",
  "qd",
  "lt",
  "km",
  "jd",
  "vl",
]);

const isAbbreviation = (before: string): boolean => {
  const token = /([\p{L}º°]+)$/u.exec(before)?.[1]?.toLowerCase();
  return (
    token !== undefined && (token.length === 1 || ABBREVIATIONS.has(token))
  );
};

const toSentence = (text: string, answer?: boolean): Sentence => ({
  text,
  normalized: normalizeText(text),
  clauses: clauseSpans(text).map((span) =>
    normalizeText(text.slice(span.start, span.end)),
  ),
  isQuestion: text.endsWith("?"),
  ...(answer === undefined ? {} : { answer }),
});

const SENTENCE_BOUNDARY = /[.!?]+(?=\s|$)|\n+/g;

/**
 * Divide a mensagem em frases, sem quebrar abreviações ("Av.", "R.").
 * "Risco de queda? Não." vira uma única frase, mantendo a resposta junto
 * da pergunta.
 */
export const splitSentences = (text: string): ReadonlyArray<Sentence> => {
  const pieces: string[] = [];
  let start = 0;
  for (const match of text.matchAll(SENTENCE_BOUNDARY)) {
    const index = match.index ?? 0;
    if (match[0] === "." && isAbbreviation(text.slice(start, index))) continue;
    pieces.push(text.slice(start, index + match[0].length).trim());
    start = index + match[0].length;
  }
  pieces.push(text.slice(start).trim());
  const sentences: Sentence[] = [];
  for (const piece of pieces.filter((value) => value.length > 0)) {
    const previous = sentences.at(-1);
    const answer = parseBareAnswer(normalizeText(piece));
    if (previous?.isQuestion === true && answer !== undefined) {
      sentences[sentences.length - 1] = toSentence(
        `${previous.text} ${piece}`,
        answer,
      );
    } else {
      sentences.push(toSentence(piece));
    }
  }
  return sentences;
};

const YES_ANSWERS = new Set([
  "sim",
  "s",
  "claro",
  "isso",
  "exato",
  "positivo",
  "correto",
  "afirmativo",
  "com certeza",
  "existe",
  "tem",
  "ha",
  "esta",
  "e",
]);

const NO_ANSWERS = new Set([
  "nao",
  "n",
  "negativo",
  "nenhum",
  "nenhuma",
  "nada",
  "nao ha",
  "nao tem",
  "nao existe",
  "nao esta",
  "nao e",
  "nenhum dos dois",
  "nem um nem outro",
  "sem risco",
  "nenhum risco",
  "nao ha risco",
  "nao tem risco",
]);

const ANSWER_FILLERS = /\b(?:obrigad[oa]|por favor|senhor|senhora|ok)\b/g;

/**
 * Interpreta respostas curtas como "Sim", "Não, não há" ou "Tem sim".
 * Retorna undefined quando a mensagem traz mais do que um sim/não.
 */
export const parseBareAnswer = (normalized: string): boolean | undefined => {
  const tokens = normalized
    .replace(ANSWER_FILLERS, " ")
    .split(/[\s:]+/)
    .filter((token) => token.length > 0)
    .filter((token, index, all) => token !== all[index - 1]);
  const answer = tokens.join(" ");
  if (YES_ANSWERS.has(answer)) return true;
  if (NO_ANSWERS.has(answer)) return false;
  // "Tem sim", "Sim, existe".
  const withoutSim = tokens.filter((token) => token !== "sim").join(" ");
  if (tokens.includes("sim") && YES_ANSWERS.has(withoutSim)) return true;
  return undefined;
};

const GREETINGS =
  /\b(?:ola|oi|oie|opa|bom dia|boa tarde|boa noite|saudacoes|tudo bem|tudo bom|como vai|prezad[oa]s?)\b/g;
const THANKS =
  /\b(?:muito|obrigad[oa]|valeu|agradeco|grat[oa]|pela ajuda|mesmo|demais)\b/g;

const consistsOnlyOf = (normalized: string, pattern: RegExp): boolean =>
  normalized.length > 0 && normalized.replace(pattern, " ").trim() === "";

export const isGreetingOnly = (normalized: string): boolean =>
  consistsOnlyOf(normalized, GREETINGS);

export const isThanksOnly = (normalized: string): boolean =>
  consistsOnlyOf(normalized, THANKS);

const FEMININE_NUMBERS = [
  "zero",
  "uma",
  "duas",
  "três",
  "quatro",
  "cinco",
  "seis",
  "sete",
  "oito",
  "nove",
  "dez",
];

/** Número por extenso no feminino ("três solicitações"). */
export const countWord = (count: number): string =>
  FEMININE_NUMBERS[count] ?? String(count);

export const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** ["a", "b", "c"] -> "a, b e c". */
export const joinPt = (
  items: ReadonlyArray<string>,
  conjunction: "e" | "ou" = "e",
): string =>
  items.length <= 1
    ? items.join("")
    : `${items.slice(0, -1).join(", ")} ${conjunction} ${items.at(-1)}`;

export type Polarity = "affirmed" | "negated" | "uncertain";

const NEGATION = /\b(?:sem|nao|nem|nenhum|nenhuma|nunca|jamais)\b/;
const UNCERTAINTY =
  /\b(?:nao sei|talvez|nao tenho certeza|possivelmente|provavelmente|pode ser que)\b/;
const TRAILING_ANSWER = /^\s*:?\s*(sim|nao)\b(?! sei)/;
/** "sem risco de queda e de contato com fios": a negação vale para as duas. */
const CONTINUATION = /^(?:de|do|da|dos|das)\b/;

const clausePolarity = (
  clause: string,
  pattern: RegExp,
): Polarity | undefined => {
  const match = pattern.exec(clause);
  if (match === null) return undefined;
  const before = clause.slice(0, match.index);
  const answer = TRAILING_ANSWER.exec(
    clause.slice(match.index + match[0].length),
  )?.[1];
  if (answer !== undefined) return answer === "sim" ? "affirmed" : "negated";
  if (UNCERTAINTY.test(before)) return "uncertain";
  return NEGATION.test(before) ? "negated" : "affirmed";
};

/**
 * Procura a expressão (sem flag "g") em cada oração e informa se ela foi
 * afirmada, negada ("sem risco de queda") ou citada com dúvida.
 * Frases interrogativas são ignoradas.
 */
export const findPolarities = (
  sentences: ReadonlyArray<Sentence>,
  pattern: RegExp,
): ReadonlyArray<Polarity> => {
  const found: Polarity[] = [];
  for (const sentence of sentences) {
    if (sentence.isQuestion) continue;
    if (sentence.answer !== undefined) {
      // "Existe risco de queda? Não.": a resposta vale para a pergunta toda.
      if (sentence.clauses.some((clause) => pattern.test(clause))) {
        found.push(sentence.answer ? "affirmed" : "negated");
      }
      continue;
    }
    let previousNegated = false;
    for (const clause of sentence.clauses) {
      const polarity = clausePolarity(clause, pattern);
      const inherited =
        polarity === "affirmed" && previousNegated && CONTINUATION.test(clause)
          ? "negated"
          : polarity;
      if (inherited !== undefined) found.push(inherited);
      previousNegated = NEGATION.test(clause) && !UNCERTAINTY.test(clause);
    }
  }
  return found;
};
