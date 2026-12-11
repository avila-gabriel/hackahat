/**
 * Caso 2 — Manutenção da rede de drenagem.
 * Fonte oficial: https://devportal.pmf.sc.gov.br/entidades/serv_pagina_print.php?acao=open&id=4257
 *
 * Os requisitos abaixo são os considerados no MVP; ajuste as listas depois
 * de conferir a fonte oficial.
 */
import type { FieldKey, ServiceDefinition } from "../types.ts";

export const DRENAGEM_ID = "DRENAGEM";

/** Exige apenas o endereço; número/ponto de referência é opcional. */
export const drenagemRequiredFields: ReadonlyArray<FieldKey> = [
  "name",
  "address",
  "description",
];

export const drenagemOptionalFields: ReadonlyArray<FieldKey> = [
  "addressReference",
  "photos",
];

export const drenagem: ServiceDefinition = {
  id: DRENAGEM_ID,
  name: "Manutenção da rede de drenagem",
  department: "Secretaria Municipal de Infraestrutura e Manutenção da Cidade",
  topic: "à infraestrutura urbana",
  sourceUrl:
    "https://devportal.pmf.sc.gov.br/entidades/serv_pagina_print.php?acao=open&id=4257",
  // Bueiro entupido e alagamento pertencem ao mesmo serviço: o orquestrador
  // mantém uma demanda aberta por serviço, então o alagamento complementa a
  // descrição do bueiro em vez de gerar outro protocolo.
  keywords: [
    "bueiro",
    "boca de lobo",
    "entupimento",
    "alagamento",
    "drenagem",
    "água acumulada",
  ],
  // Variações sobre o texto normalizado (minúsculo e sem acentos).
  patterns: [
    /\bbueir\w*/, // bueiro, bueiros
    /\bbocas? de lobo\b/,
    /\bentup\w*/, // entupido, entupida, entupiu
    /\balag(?:a|ad[oa]s?|ament\w*|ou|ando|am|ar)\b/, // rua alagada, alagou
    /\binund\w*/, // inundação, inundada
    /\benchente\w*/,
    /\bagua\w* (?:acumulad\w*|parad\w*|empocad\w*|empossad\w*)/,
    /\bpocas? (?:d|de) agua\b/,
  ],
  requiredFields: drenagemRequiredFields,
  optionalFields: drenagemOptionalFields,
  descriptionField: "description",
  // Regra do MVP: completa quando nome, endereço e descrição foram
  // informados. A fotografia é opcional e não bloqueia o protocolo.
  validate: ({ byRequiredFields }) => byRequiredFields,
};
