// Definição da API do monólito, compartilhada pelo servidor (handlers) e pela tela (cliente tipado).
import { Schema } from "effect";
import {
  HttpApi,
  HttpApiEndpoint,
  HttpApiGroup,
  HttpApiSchema,
} from "effect/http-api";
import {
  Acao,
  CampoObrigatorio,
  Demanda,
  DemandaNaoEncontrada,
  FalhaGeracaoMensagem,
  Secretaria,
  Servidor,
  Status,
  TransicaoInvalida,
} from "../domain/modelo.ts";

export const Contexto = Schema.Struct({
  secretarias: Schema.Array(Secretaria),
  servidores: Schema.Array(Servidor),
});
export type Contexto = typeof Contexto.Type;

export const Contagem = Schema.Struct({ status: Status, total: Schema.Number });

export const ListaDemandas = Schema.Struct({
  /** Instante do servidor, usado para calcular o tempo de espera. */
  agora: Schema.String,
  demandas: Schema.Array(Demanda),
  contagens: Schema.Array(Contagem),
  total: Schema.Number,
});
export type ListaDemandas = typeof ListaDemandas.Type;

export const PedidoAcao = Schema.Struct({
  servidorId: Schema.String,
  acao: Acao,
});
export type PedidoAcao = typeof PedidoAcao.Type;

export class DemandasApi extends HttpApiGroup.make("demandas")
  .add(
    HttpApiEndpoint.get("contexto", "/contexto", { success: Contexto }),
    HttpApiEndpoint.get("listar", "/secretarias/:secretariaId/demandas", {
      params: { secretariaId: Schema.String },
      query: {
        status: Schema.optional(Status),
        busca: Schema.optional(Schema.String),
      },
      success: ListaDemandas,
    }),
    HttpApiEndpoint.get("obter", "/demandas/:id", {
      params: { id: Schema.String },
      success: Demanda,
      error: DemandaNaoEncontrada.pipe(HttpApiSchema.status(404)),
    }),
    HttpApiEndpoint.post("executar", "/demandas/:id/acoes", {
      params: { id: Schema.String },
      payload: PedidoAcao,
      success: Demanda,
      error: [
        DemandaNaoEncontrada.pipe(HttpApiSchema.status(404)),
        TransicaoInvalida.pipe(HttpApiSchema.status(409)),
        CampoObrigatorio.pipe(HttpApiSchema.status(422)),
        FalhaGeracaoMensagem.pipe(HttpApiSchema.status(503)),
      ],
    }),
  )
  .prefix("/api") {}

export class Api extends HttpApi.make("tela-servidor").add(DemandasApi) {}
