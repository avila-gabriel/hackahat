// Intérprete de efeitos do programa: único módulo do cliente que toca rede, timers e DOM.
import { Effect } from "effect";
import { FetchHttpClient } from "effect/http";
import { HttpApiClient } from "effect/http-api";
import { Api } from "../api/Api.ts";
import type { Efeito, Msg } from "./programa.ts";

const cliente = HttpApiClient.make(Api, {
  baseUrl: window.location.origin,
}).pipe(Effect.provide(FetchHttpClient.layer));

const descreverErro = (erro: unknown): string => {
  if (typeof erro === "object" && erro !== null && "_tag" in erro) {
    switch (erro._tag) {
      case "TransicaoInvalida":
        return "Esta ação não é permitida no status atual da demanda.";
      case "CampoObrigatorio":
        return "Preencha todos os campos obrigatórios.";
      case "DemandaNaoEncontrada":
        return "A demanda não foi encontrada.";
      case "FalhaGeracaoMensagem":
        return "A IA não conseguiu gerar a mensagem para o solicitante. Nada foi alterado.";
    }
  }
  return "Não foi possível falar com o servidor. Tente novamente.";
};

const ehFalhaIA = (erro: unknown) =>
  typeof erro === "object" &&
  erro !== null &&
  "_tag" in erro &&
  erro._tag === "FalhaGeracaoMensagem";

const rodar = <A>(
  programa: Effect.Effect<A, unknown>,
  sucesso: (valor: A) => Msg,
  falha: (erro: unknown) => Msg,
  dispatch: (msg: Msg) => void,
) =>
  Effect.runPromise(
    programa.pipe(
      Effect.match({ onSuccess: sucesso, onFailure: falha }),
      Effect.catchCause(() =>
        Effect.succeed(falha(new Error("falha inesperada"))),
      ),
    ),
  ).then(dispatch);

export const executarEfeito = (
  dispatch: (msg: Msg) => void,
  efeito: Efeito,
): void | Promise<void> => {
  switch (efeito.type) {
    case "CarregarContexto":
      return rodar(
        Effect.flatMap(cliente, (c) => c.demandas.contexto()),
        (contexto) => ({ type: "ContextoCarregado", contexto }),
        (erro) => ({ type: "FalhaCarregar", mensagem: descreverErro(erro) }),
        dispatch,
      );
    case "CarregarLista":
      return rodar(
        Effect.flatMap(cliente, (c) =>
          c.demandas.listar({
            params: { secretariaId: efeito.secretariaId },
            query: {
              ...(efeito.status === undefined ? {} : { status: efeito.status }),
              ...(efeito.busca.trim() === "" ? {} : { busca: efeito.busca }),
            },
          }),
        ),
        (lista) => ({ type: "ListaCarregada", seq: efeito.seq, lista }),
        (erro) => ({ type: "FalhaCarregar", mensagem: descreverErro(erro) }),
        dispatch,
      );
    case "CarregarDemanda":
      return rodar(
        Effect.flatMap(cliente, (c) =>
          c.demandas.obter({ params: { id: efeito.id } }),
        ),
        (demanda) => ({ type: "DemandaCarregada", demanda }),
        (erro) => ({ type: "FalhaCarregar", mensagem: descreverErro(erro) }),
        dispatch,
      );
    case "ExecutarAcao":
      return rodar(
        Effect.flatMap(cliente, (c) =>
          c.demandas.executar({
            params: { id: efeito.demandaId },
            payload: { servidorId: efeito.servidorId, acao: efeito.acao },
          }),
        ),
        (demanda) => ({
          type: "AcaoConcluida",
          acao: efeito.acao._tag,
          demanda,
        }),
        (erro) => ({
          type: "AcaoFalhou",
          acao: efeito.acao._tag,
          mensagem: descreverErro(erro),
          falhaIA: ehFalhaIA(erro),
        }),
        dispatch,
      );
    case "AgendarFimToast":
      window.setTimeout(
        () => dispatch({ type: "ToastExpirou", id: efeito.id }),
        5000,
      );
      return;
    case "Focar":
      // Espera o próximo quadro para o elemento já estar no DOM.
      window.requestAnimationFrame(() => {
        const alvo = document.querySelector<HTMLElement>(efeito.seletor);
        alvo?.focus();
      });
      return;
  }
};
