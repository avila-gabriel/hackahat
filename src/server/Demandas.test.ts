import { Effect, Layer } from "effect";
import { describe, expect, test } from "vitest";
import { demandasExemplo, SECRETARIAS, SERVIDORES } from "./dadosExemplo.ts";
import * as Demandas from "./Demandas.ts";
import * as GeradorMensagem from "./GeradorMensagem.ts";

const banco = () => ({
  secretarias: SECRETARIAS,
  servidores: SERVIDORES,
  demandas: demandasExemplo(Date.parse("2025-06-01T12:00:00Z")),
});

const rodar = <A, E>(
  programa: Effect.Effect<A, E, Demandas.Demandas>,
  opcoes: { readonly sempreFalhar?: boolean } = {},
) =>
  Effect.runPromise(
    Effect.result(programa).pipe(
      Effect.provide(
        Demandas.layer(banco()).pipe(
          Layer.provide(GeradorMensagem.layerMock({ atrasoMs: 0, ...opcoes })),
        ),
      ),
    ),
  );

describe("serviço de demandas", () => {
  test("transição inválida não grava nada", async () => {
    const r = await rodar(
      Effect.gen(function* () {
        const s = yield* Demandas.Demandas;
        const antes = yield* s.obter("d6"); // Em execução
        const erro = yield* Effect.flip(
          s.executar("d6", "carlos", { _tag: "Reprovar", motivo: "x" }),
        );
        const depois = yield* s.obter("d6");
        return { antes, depois, erro };
      }),
    );
    if (r._tag !== "Success") throw new Error("esperava sucesso");
    expect(r.success.erro._tag).toBe("TransicaoInvalida");
    expect(r.success.depois).toEqual(r.success.antes);
  });

  test("falha da IA não muda o status nem grava itens", async () => {
    const r = await rodar(
      Effect.gen(function* () {
        const s = yield* Demandas.Demandas;
        const antes = yield* s.obter("d3"); // Em análise
        const erro = yield* Effect.flip(
          s.executar("d3", "ana", {
            _tag: "Finalizar",
            texto: "Calçada refeita.",
          }),
        );
        const depois = yield* s.obter("d3");
        return { antes, depois, erro };
      }),
      { sempreFalhar: true },
    );
    if (r._tag !== "Success") throw new Error("esperava sucesso");
    expect(r.success.erro._tag).toBe("FalhaGeracaoMensagem");
    expect(r.success.depois.status).toBe("Em análise");
    expect(r.success.depois.linhaDoTempo).toHaveLength(
      r.success.antes.linhaDoTempo.length,
    );
  });

  test("ação com mensagem grava texto interno, mensagem da IA e evento", async () => {
    const r = await rodar(
      Effect.gen(function* () {
        const s = yield* Demandas.Demandas;
        return yield* s.executar("d3", "ana", {
          _tag: "Finalizar",
          texto: "Calçada refeita.",
        });
      }),
    );
    if (r._tag !== "Success") throw new Error("esperava sucesso");
    const tags = r.success.linhaDoTempo.slice(-3).map((i) => i._tag);
    expect(r.success.status).toBe("Finalizada");
    expect(tags).toEqual(["TextoInterno", "MensagemIA", "EventoStatus"]);
  });

  test("transferência muda a secretaria, define Transferida e registra o tipo", async () => {
    const r = await rodar(
      Effect.gen(function* () {
        const s = yield* Demandas.Demandas;
        const d = yield* s.executar("d1", "ana", {
          _tag: "Transferir",
          destinoId: "floram",
          tipo: "Encaminhamento incorreto da IA",
          motivo: "É poda de árvore.",
        });
        const origem = yield* s.listar("infra", {});
        const destino = yield* s.listar("floram", {});
        return { d, origem, destino };
      }),
    );
    if (r._tag !== "Success") throw new Error("esperava sucesso");
    const { d, origem, destino } = r.success;
    expect(d.status).toBe("Transferida");
    expect(d.secretariaId).toBe("floram");
    const ultimo = d.linhaDoTempo.at(-1);
    expect(ultimo?._tag === "EventoTransferencia" ? ultimo.tipo : null).toBe(
      "Encaminhamento incorreto da IA",
    );
    expect(origem.demandas.some((x) => x.id === "d1")).toBe(false);
    expect(destino.demandas.some((x) => x.id === "d1")).toBe(true);
  });
});
