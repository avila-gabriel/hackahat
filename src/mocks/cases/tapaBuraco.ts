/**
 * Caso 1 — Tapa-buraco.
 * Fonte oficial: https://servicos.floripa.sc.gov.br/atendimento/servico-info/499
 *
 * Os requisitos abaixo são os considerados no MVP; ajuste as listas depois
 * de conferir a fonte oficial.
 */
import type { FieldKey, ServiceDefinition } from "../types.ts";

export const TAPA_BURACO_ID = "TAPA_BURACO";

/** Endereço completo = logradouro (address) + número/ponto de referência. */
export const tapaBuracoRequiredFields: ReadonlyArray<FieldKey> = [
  "name",
  "address",
  "addressReference",
  "description",
];

export const tapaBuracoOptionalFields: ReadonlyArray<FieldKey> = ["photos"];

export const tapaBuraco: ServiceDefinition = {
  id: TAPA_BURACO_ID,
  name: "Tapa-buraco",
  department: "Secretaria Municipal de Infraestrutura e Manutenção da Cidade",
  topic: "à infraestrutura urbana",
  sourceUrl: "https://servicos.floripa.sc.gov.br/atendimento/servico-info/499",
  keywords: [
    "buraco",
    "buracos",
    "tapa-buraco",
    "asfalto danificado",
    "pavimentação danificada",
    "lajotas danificadas",
  ],
  // Variações sobre o texto normalizado (minúsculo e sem acentos).
  patterns: [
    /\bburac\w*/, // buraco, buracos, buracão
    /\bburaq\w*/, // buraqueira
    /\besburacad\w*/, // rua esburacada
    /\b(?:asfalto|pavimento|pavimentacao|calcamento|lajotas?|paralelepipedos?)\b(?:\s+\w+){0,3}?\s+(?:danificad\w*|estragad\w*|quebrad\w*|afundad\w*|rachad\w*|solt[oa]s?|cedendo)/,
  ],
  requiredFields: tapaBuracoRequiredFields,
  optionalFields: tapaBuracoOptionalFields,
  descriptionField: "description",
  // Regra do MVP: completa quando nome, endereço completo e descrição foram
  // informados. A fotografia é opcional e não bloqueia o protocolo.
  validate: ({ byRequiredFields }) => byRequiredFields,
};
