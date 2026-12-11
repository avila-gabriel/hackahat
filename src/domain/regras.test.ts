import { describe, expect, test } from "vitest";
import type { Status, TipoAcao } from "./modelo.ts";
import {
  acaoPrincipal,
  acoesDisponiveis,
  podeExecutar,
  statusDestino,
} from "./regras.ts";

// Tabela da spec (docs/tela-servidor/spec.md, "Status e transições").
const TABELA: ReadonlyArray<
  [Status, ReadonlyArray<TipoAcao>, TipoAcao | null]
> = [
  ["Nova", ["IniciarAnalise", "Transferir"], "IniciarAnalise"],
  ["Transferida", ["IniciarAnalise", "Transferir"], "IniciarAnalise"],
  ["Devolvida", ["IniciarAnalise", "Transferir"], "IniciarAnalise"],
  [
    "Em análise",
    [
      "IniciarExecucao",
      "SolicitarDocumentos",
      "Finalizar",
      "Reprovar",
      "Transferir",
    ],
    "Finalizar",
  ],
  ["Aguardando documentos", ["Reprovar", "Transferir"], null],
  ["Em execução", ["Finalizar"], "Finalizar"],
  ["Finalizada", [], null],
  ["Reprovada", [], null],
];

describe("regras de status", () => {
  test.each(TABELA)(
    "%s: ações e ação principal",
    (status, acoes, principal) => {
      expect([...acoesDisponiveis(status)].sort()).toEqual([...acoes].sort());
      expect(acaoPrincipal(status)).toBe(principal);
    },
  );

  test("transições inválidas são recusadas", () => {
    expect(podeExecutar("Em execução", "Reprovar")).toBe(false);
    expect(podeExecutar("Em execução", "Transferir")).toBe(false);
    expect(podeExecutar("Devolvida", "Finalizar")).toBe(false);
    expect(podeExecutar("Finalizada", "IniciarAnalise")).toBe(false);
  });

  test("status de destino de cada ação", () => {
    expect(statusDestino("IniciarAnalise")).toBe("Em análise");
    expect(statusDestino("IniciarExecucao")).toBe("Em execução");
    expect(statusDestino("SolicitarDocumentos")).toBe("Aguardando documentos");
    expect(statusDestino("Finalizar")).toBe("Finalizada");
    expect(statusDestino("Reprovar")).toBe("Reprovada");
    expect(statusDestino("Transferir")).toBe("Transferida");
  });
});
