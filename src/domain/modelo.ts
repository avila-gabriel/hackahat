// Contrato de dados da tela do servidor (docs/tela-servidor/spec.md, "Contrato de dados").
// Compartilhado pelo servidor e pela tela; a outra equipe produz dados neste formato.
import { Schema } from "effect";

export const Status = Schema.Literals([
  "Nova",
  "Transferida",
  "Devolvida",
  "Em análise",
  "Aguardando documentos",
  "Em execução",
  "Finalizada",
  "Reprovada",
]);
export type Status = typeof Status.Type;

export const TipoTransferencia = Schema.Literals([
  "Encaminhamento incorreto da IA",
  "Dependência de outra secretaria",
]);
export type TipoTransferencia = typeof TipoTransferencia.Type;

export const Secretaria = Schema.Struct({
  id: Schema.String,
  nome: Schema.String,
});
export type Secretaria = typeof Secretaria.Type;

export const Servidor = Schema.Struct({
  id: Schema.String,
  nome: Schema.String,
  secretariaId: Schema.String,
});
export type Servidor = typeof Servidor.Type;

export const Endereco = Schema.Struct({
  logradouro: Schema.String,
  numero: Schema.String,
  bairro: Schema.String,
  cidade: Schema.String,
});
export type Endereco = typeof Endereco.Type;

export const Solicitante = Schema.Struct({
  nome: Schema.String,
  cpf: Schema.String,
  telefone: Schema.String,
  email: Schema.String,
  endereco: Endereco,
});
export type Solicitante = typeof Solicitante.Type;

export const Anexo = Schema.Struct({
  id: Schema.String,
  nomeArquivo: Schema.String,
  tipo: Schema.String,
  enviadoEm: Schema.String,
  origem: Schema.Literal("solicitante"),
  url: Schema.String,
});
export type Anexo = typeof Anexo.Type;

/** Ações que geram mensagem da IA ao solicitante. */
export const AcaoComMensagem = Schema.Literals([
  "Solicitar documentos",
  "Finalizar",
  "Reprovar",
]);
export type AcaoComMensagem = typeof AcaoComMensagem.Type;

export const MensagemSolicitante = Schema.TaggedStruct("MensagemSolicitante", {
  id: Schema.String,
  em: Schema.String,
  texto: Schema.String,
  anexos: Schema.Array(Anexo),
});

export const MensagemIA = Schema.TaggedStruct("MensagemIA", {
  id: Schema.String,
  em: Schema.String,
  texto: Schema.String,
  /** Ação que originou a mensagem; ausente na conversa original do chat. */
  acao: Schema.NullOr(AcaoComMensagem),
});

export const TextoInterno = Schema.TaggedStruct("TextoInterno", {
  id: Schema.String,
  em: Schema.String,
  texto: Schema.String,
  acao: AcaoComMensagem,
  servidorNome: Schema.String,
});

export const EventoStatus = Schema.TaggedStruct("EventoStatus", {
  id: Schema.String,
  em: Schema.String,
  de: Schema.NullOr(Status),
  para: Status,
  servidorNome: Schema.String,
});

export const EventoTransferencia = Schema.TaggedStruct("EventoTransferencia", {
  id: Schema.String,
  em: Schema.String,
  origemId: Schema.String,
  origemNome: Schema.String,
  destinoId: Schema.String,
  destinoNome: Schema.String,
  tipo: TipoTransferencia,
  motivo: Schema.String,
  servidorNome: Schema.String,
});

export const ItemLinhaDoTempo = Schema.Union([
  MensagemSolicitante,
  MensagemIA,
  TextoInterno,
  EventoStatus,
  EventoTransferencia,
]);
export type ItemLinhaDoTempo = typeof ItemLinhaDoTempo.Type;

export const Demanda = Schema.Struct({
  id: Schema.String,
  protocolo: Schema.String,
  criadaEm: Schema.String,
  secretariaId: Schema.String,
  categoria: Schema.String,
  textoOriginal: Schema.String,
  resumoIA: Schema.String,
  classificacaoIA: Schema.String,
  status: Status,
  solicitante: Solicitante,
  anexos: Schema.Array(Anexo),
  linhaDoTempo: Schema.Array(ItemLinhaDoTempo),
});
export type Demanda = typeof Demanda.Type;

/** Ação executada pelo servidor sobre uma demanda. */
export const Acao = Schema.Union([
  Schema.TaggedStruct("IniciarAnalise", {}),
  Schema.TaggedStruct("IniciarExecucao", {}),
  Schema.TaggedStruct("SolicitarDocumentos", { texto: Schema.String }),
  Schema.TaggedStruct("Finalizar", { texto: Schema.String }),
  Schema.TaggedStruct("Reprovar", { motivo: Schema.String }),
  Schema.TaggedStruct("Transferir", {
    destinoId: Schema.String,
    tipo: TipoTransferencia,
    motivo: Schema.String,
  }),
]);
export type Acao = typeof Acao.Type;
export type TipoAcao = Acao["_tag"];

export class DemandaNaoEncontrada extends Schema.TaggedError<DemandaNaoEncontrada>()(
  "DemandaNaoEncontrada",
  { id: Schema.String },
) {}

export class TransicaoInvalida extends Schema.TaggedError<TransicaoInvalida>()(
  "TransicaoInvalida",
  { status: Status, acao: Schema.String },
) {}

export class CampoObrigatorio extends Schema.TaggedError<CampoObrigatorio>()(
  "CampoObrigatorio",
  { campo: Schema.String },
) {}

export class FalhaGeracaoMensagem extends Schema.TaggedError<FalhaGeracaoMensagem>()(
  "FalhaGeracaoMensagem",
  { detalhe: Schema.String },
) {}
