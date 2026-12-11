// Serviço de demandas sobre o banco em memória (spec: "Interface do serviço de demandas").
import { Clock, Context, Effect, Layer, Ref } from "effect";
import type { Contexto, ListaDemandas } from "../api/Api.ts";
import {
  type Acao,
  type AcaoComMensagem,
  type Anexo,
  CampoObrigatorio,
  type Demanda,
  DemandaNaoEncontrada,
  type FalhaGeracaoMensagem,
  type ItemLinhaDoTempo,
  type Secretaria,
  type Servidor,
  type Status,
  TransicaoInvalida,
} from "../domain/modelo.ts";
import { podeExecutar, statusDestino, TODOS_STATUS } from "../domain/regras.ts";
import { GeradorMensagem } from "./GeradorMensagem.ts";

export type Banco = Readonly<{
  secretarias: ReadonlyArray<Secretaria>;
  servidores: ReadonlyArray<Servidor>;
  demandas: ReadonlyArray<Demanda>;
}>;

export type ErroAcao =
  | DemandaNaoEncontrada
  | TransicaoInvalida
  | CampoObrigatorio
  | FalhaGeracaoMensagem;

export class Demandas extends Context.Service<
  Demandas,
  {
    contexto(): Effect.Effect<Contexto>;
    listar(
      secretariaId: string,
      filtro: {
        readonly status?: Status | undefined;
        readonly busca?: string | undefined;
      },
    ): Effect.Effect<ListaDemandas>;
    obter(id: string): Effect.Effect<Demanda, DemandaNaoEncontrada>;
    anexo(id: string): Effect.Effect<Anexo | undefined>;
    executar(
      id: string,
      servidorId: string,
      acao: Acao,
    ): Effect.Effect<Demanda, ErroAcao>;
  }
>()("tela-servidor/server/Demandas") {}

const normalizar = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const casaBusca = (d: Demanda, busca: string) => {
  const termo = normalizar(busca.trim());
  return (
    termo === "" ||
    normalizar(d.protocolo).includes(termo) ||
    normalizar(d.solicitante.nome).includes(termo)
  );
};

const maisAntigaPrimeiro = (a: Demanda, b: Demanda) =>
  a.criadaEm.localeCompare(b.criadaEm);

/** Valida os campos obrigatórios da ação; devolve o nome do primeiro campo vazio. */
const campoVazio = (acao: Acao): string | undefined => {
  const vazio = (s: string) => s.trim() === "";
  switch (acao._tag) {
    case "IniciarAnalise":
    case "IniciarExecucao":
      return undefined;
    case "SolicitarDocumentos":
    case "Finalizar":
      return vazio(acao.texto) ? "texto" : undefined;
    case "Reprovar":
      return vazio(acao.motivo) ? "motivo" : undefined;
    case "Transferir":
      return vazio(acao.destinoId)
        ? "destinoId"
        : vazio(acao.motivo)
          ? "motivo"
          : undefined;
  }
};

const ROTULO_MENSAGEM: Partial<Record<Acao["_tag"], AcaoComMensagem>> = {
  SolicitarDocumentos: "Solicitar documentos",
  Finalizar: "Finalizar",
  Reprovar: "Reprovar",
};

export const layer = (inicial: Banco) =>
  Layer.effect(
    Demandas,
    Effect.gen(function* () {
      const banco = yield* Ref.make(inicial);
      const gerador = yield* GeradorMensagem;
      let sequencia = 0;
      const novoId = () => {
        sequencia += 1;
        return `evt-${sequencia}`;
      };

      const obter = (id: string) =>
        Ref.get(banco).pipe(
          Effect.flatMap((b) => {
            const d = b.demandas.find((x) => x.id === id);
            return d === undefined
              ? Effect.fail(new DemandaNaoEncontrada({ id }))
              : Effect.succeed(d);
          }),
        );

      const executar = Effect.fn("Demandas.executar")(function* (
        id: string,
        servidorId: string,
        acao: Acao,
      ) {
        const demanda = yield* obter(id);
        const b = yield* Ref.get(banco);
        const servidor = b.servidores.find((s) => s.id === servidorId);
        const servidorNome = servidor?.nome ?? "Servidor";
        if (!podeExecutar(demanda.status, acao._tag)) {
          return yield* new TransicaoInvalida({
            status: demanda.status,
            acao: acao._tag,
          });
        }
        const campo = campoVazio(acao);
        if (campo !== undefined) {
          return yield* new CampoObrigatorio({ campo });
        }
        const em = new Date(yield* Clock.currentTimeMillis).toISOString();
        const para = statusDestino(acao._tag);
        const evento: ItemLinhaDoTempo = {
          _tag: "EventoStatus",
          id: novoId(),
          em,
          de: demanda.status,
          para,
          servidorNome,
        };
        let itens: ReadonlyArray<ItemLinhaDoTempo> = [evento];
        let secretariaId = demanda.secretariaId;

        const rotulo = ROTULO_MENSAGEM[acao._tag];
        if (rotulo !== undefined) {
          const texto =
            acao._tag === "Reprovar"
              ? acao.motivo
              : acao._tag === "SolicitarDocumentos" || acao._tag === "Finalizar"
                ? acao.texto
                : "";
          // A mensagem precisa ser gerada antes de qualquer gravação (spec: "Mensagem é condição para a ação").
          const mensagem = yield* gerador.gerar(rotulo, texto, demanda);
          itens = [
            {
              _tag: "TextoInterno",
              id: novoId(),
              em,
              texto: texto.trim(),
              acao: rotulo,
              servidorNome,
            },
            {
              _tag: "MensagemIA",
              id: novoId(),
              em,
              texto: mensagem,
              acao: rotulo,
            },
            evento,
          ];
        }

        if (acao._tag === "Transferir") {
          const origem = b.secretarias.find(
            (s) => s.id === demanda.secretariaId,
          );
          const destino = b.secretarias.find((s) => s.id === acao.destinoId);
          if (destino === undefined || destino.id === demanda.secretariaId) {
            return yield* new CampoObrigatorio({ campo: "destinoId" });
          }
          secretariaId = destino.id;
          itens = [
            {
              _tag: "EventoTransferencia",
              id: novoId(),
              em,
              origemId: demanda.secretariaId,
              origemNome: origem?.nome ?? demanda.secretariaId,
              destinoId: destino.id,
              destinoNome: destino.nome,
              tipo: acao.tipo,
              motivo: acao.motivo.trim(),
              servidorNome,
            },
          ];
        }

        const atualizada: Demanda = {
          ...demanda,
          status: para,
          secretariaId,
          linhaDoTempo: [...demanda.linhaDoTempo, ...itens],
        };
        yield* Ref.update(banco, (atual) => ({
          ...atual,
          demandas: atual.demandas.map((d) => (d.id === id ? atualizada : d)),
        }));
        return atualizada;
      });

      return Demandas.of({
        contexto: () =>
          Ref.get(banco).pipe(
            Effect.map((b) => ({
              secretarias: b.secretarias,
              servidores: b.servidores,
            })),
          ),
        listar: (secretariaId, filtro) =>
          Effect.gen(function* () {
            const b = yield* Ref.get(banco);
            const agora = new Date(
              yield* Clock.currentTimeMillis,
            ).toISOString();
            const daSecretaria = b.demandas.filter(
              (d) => d.secretariaId === secretariaId,
            );
            const busca = filtro.busca ?? "";
            const encontradas = daSecretaria.filter((d) => casaBusca(d, busca));
            const contagens = TODOS_STATUS.map((status) => ({
              status,
              total: encontradas.filter((d) => d.status === status).length,
            }));
            const demandas = encontradas
              .filter(
                (d) =>
                  filtro.status === undefined || d.status === filtro.status,
              )
              .toSorted(maisAntigaPrimeiro);
            return { agora, demandas, contagens, total: encontradas.length };
          }),
        obter,
        anexo: (id) =>
          Ref.get(banco).pipe(
            Effect.map((b) =>
              b.demandas.flatMap((d) => d.anexos).find((a) => a.id === id),
            ),
          ),
        executar,
      });
    }),
  );
