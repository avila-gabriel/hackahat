// @vitest-environment jsdom
import { mountProgram } from "@pairshaped/hypertea/testing";
import { describe, expect, test } from "vitest";
import {
  demandasExemplo,
  SECRETARIAS,
  SERVIDORES,
} from "../server/dadosExemplo.ts";
import { programa } from "./programa.ts";

const demandas = demandasExemplo(Date.parse("2025-06-01T12:00:00Z"));

const montar = async () => {
  const node = document.createElement("div");
  document.body.append(node);
  const app = mountProgram({ flags: undefined, node, program: programa });
  app.dispatch({
    type: "ContextoCarregado",
    contexto: { secretarias: SECRETARIAS, servidores: SERVIDORES },
  });
  const daInfra = demandas.filter((d) => d.secretariaId === "infra");
  app.dispatch({
    type: "ListaCarregada",
    seq: app.model().seqLista,
    lista: {
      agora: "2025-06-01T12:00:00Z",
      demandas: daInfra,
      contagens: [],
      total: daInfra.length,
    },
  });
  await app.settle();
  return { app, node };
};

const abrirEmAnalise = async (
  app: Awaited<ReturnType<typeof montar>>["app"],
) => {
  app.dispatch({ type: "DemandaEscolhida", id: "d3" });
  await app.settle();
};

describe("programa da caixa de entrada", () => {
  test("falha da IA mantém o modal aberto com o texto e oferece Tentar novamente", async () => {
    const { app, node } = await montar();
    await abrirEmAnalise(app);
    app.dispatch({ type: "AcaoClicada", acao: "Finalizar" });
    app.dispatch({
      type: "CampoAlterado",
      campo: "texto",
      valor: "Calçada refeita.",
    });
    app.dispatch({ type: "ModalConfirmado" });
    await app.settle();
    expect(node.textContent).toContain("Gerando mensagem...");

    const pendente = app
      .effects()
      .findIndex((e) => e.effect.type === "ExecutarAcao");
    const efeito = app.takeEffect(pendente);
    efeito?.dispatch({
      type: "AcaoFalhou",
      acao: "Finalizar",
      mensagem:
        "A IA não conseguiu gerar a mensagem para o solicitante. Nada foi alterado.",
      falhaIA: true,
    });
    await app.settle();

    expect(app.model().modal?.texto).toBe("Calçada refeita.");
    expect(app.model().detalhe?.status).toBe("Em análise");
    expect(node.querySelector('[role="dialog"]')).not.toBeNull();
    expect(node.textContent).toContain("Tentar novamente");
  });

  test("transferência concluída volta o detalhe ao estado vazio", async () => {
    const { app, node } = await montar();
    await abrirEmAnalise(app);
    app.dispatch({ type: "AcaoClicada", acao: "Transferir" });
    app.dispatch({
      type: "CampoAlterado",
      campo: "destinoId",
      valor: "floram",
    });
    app.dispatch({
      type: "CampoAlterado",
      campo: "tipo",
      valor: "Dependência de outra secretaria",
    });
    app.dispatch({
      type: "CampoAlterado",
      campo: "texto",
      valor: "Precisa de licença ambiental.",
    });
    app.dispatch({ type: "ModalConfirmado" });
    const pendente = app
      .effects()
      .findIndex((e) => e.effect.type === "ExecutarAcao");
    const efeito = app.takeEffect(pendente);
    const original = demandas.find((d) => d.id === "d3");
    if (original === undefined) throw new Error("dado de exemplo ausente");
    efeito?.dispatch({
      type: "AcaoConcluida",
      acao: "Transferir",
      demanda: { ...original, status: "Transferida", secretariaId: "floram" },
    });
    await app.settle();

    expect(app.model().selecionadaId).toBeNull();
    expect(app.model().modal).toBeNull();
    expect(node.textContent).toContain("Selecione uma demanda");
  });
});
