// Regras de status (docs/tela-servidor/spec.md, "Status e transições").
// Módulo puro: a tela decide o que mostrar e o servidor valida transições com as mesmas regras.
import type { Status, TipoAcao } from "./modelo.ts";

export const TODOS_STATUS: ReadonlyArray<Status> = [
  "Nova",
  "Transferida",
  "Devolvida",
  "Em análise",
  "Aguardando documentos",
  "Em execução",
  "Finalizada",
  "Reprovada",
];

const ACOES: Readonly<Record<Status, ReadonlyArray<TipoAcao>>> = {
  Nova: ["IniciarAnalise", "Transferir"],
  Transferida: ["IniciarAnalise", "Transferir"],
  Devolvida: ["IniciarAnalise", "Transferir"],
  "Em análise": [
    "Finalizar",
    "IniciarExecucao",
    "SolicitarDocumentos",
    "Reprovar",
    "Transferir",
  ],
  "Aguardando documentos": ["Reprovar", "Transferir"],
  "Em execução": ["Finalizar"],
  Finalizada: [],
  Reprovada: [],
};

const PRINCIPAL: Readonly<Record<Status, TipoAcao | null>> = {
  Nova: "IniciarAnalise",
  Transferida: "IniciarAnalise",
  Devolvida: "IniciarAnalise",
  "Em análise": "Finalizar",
  "Aguardando documentos": null,
  "Em execução": "Finalizar",
  Finalizada: null,
  Reprovada: null,
};

const DESTINO: Readonly<Record<TipoAcao, Status>> = {
  IniciarAnalise: "Em análise",
  IniciarExecucao: "Em execução",
  SolicitarDocumentos: "Aguardando documentos",
  Finalizar: "Finalizada",
  Reprovar: "Reprovada",
  Transferir: "Transferida",
};

export const ROTULO_ACAO: Readonly<Record<TipoAcao, string>> = {
  IniciarAnalise: "Iniciar análise",
  IniciarExecucao: "Iniciar execução",
  SolicitarDocumentos: "Solicitar documentos",
  Finalizar: "Finalizar",
  Reprovar: "Reprovar",
  Transferir: "Transferir",
};

/** Campos obrigatórios por ação, na ordem em que aparecem no modal. */
export const CAMPOS_OBRIGATORIOS: Readonly<
  Record<TipoAcao, ReadonlyArray<string>>
> = {
  IniciarAnalise: [],
  IniciarExecucao: [],
  SolicitarDocumentos: ["texto"],
  Finalizar: ["texto"],
  Reprovar: ["motivo"],
  Transferir: ["destinoId", "tipo", "motivo"],
};

export const acoesDisponiveis = (status: Status): ReadonlyArray<TipoAcao> =>
  ACOES[status];

export const acaoPrincipal = (status: Status): TipoAcao | null =>
  PRINCIPAL[status];

export const podeExecutar = (status: Status, acao: TipoAcao): boolean =>
  ACOES[status].includes(acao);

export const statusDestino = (acao: TipoAcao): Status => DESTINO[acao];

export const geraMensagem = (acao: TipoAcao): boolean =>
  acao === "SolicitarDocumentos" || acao === "Finalizar" || acao === "Reprovar";

export const precisaModal = (acao: TipoAcao): boolean =>
  CAMPOS_OBRIGATORIOS[acao].length > 0;

/** Status que pedem ação do servidor e ganham destaque na lista. */
export const pedeAcao = (status: Status): boolean =>
  status === "Nova" || status === "Transferida" || status === "Devolvida";

export const ehFinal = (status: Status): boolean =>
  status === "Finalizada" || status === "Reprovada";
