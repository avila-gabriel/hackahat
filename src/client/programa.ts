// Programa Hypertea da caixa de entrada do servidor (docs/tela-servidor/spec.md).
// Módulo puro: modelo, mensagens, update e view. Efeitos são interpretados em efeitos.ts.
import {
  bindEvents,
  defineProgram,
  h,
  keyPressed,
  type ProgramSubscription,
  type Transition,
  type VNode,
} from "@pairshaped/hypertea/program";
import type { Contexto, ListaDemandas } from "../api/Api.ts";
import type {
  Acao,
  Anexo,
  Demanda,
  ItemLinhaDoTempo,
  Status,
  TipoAcao,
  TipoTransferencia,
} from "../domain/modelo.ts";
import {
  acaoPrincipal,
  acoesDisponiveis,
  geraMensagem,
  pedeAcao,
  precisaModal,
  ROTULO_ACAO,
  TODOS_STATUS,
} from "../domain/regras.ts";

// ---------------------------------------------------------------- modelo

export type AbaLista = Status | "Todas";
export type AbaDetalhe = "Dados" | "Conversa";

export type Modal = Readonly<{
  acao: TipoAcao;
  texto: string;
  destinoId: string;
  tipo: TipoTransferencia | "";
  estado: "editando" | "enviando" | "erro";
  erro: string;
}>;

export type Toast = Readonly<{
  id: number;
  texto: string;
  tipo: "sucesso" | "erro";
}>;

export type Model = Readonly<{
  contexto: Contexto | null;
  servidorId: string;
  abaLista: AbaLista;
  busca: string;
  lista: ListaDemandas | null;
  carregandoLista: boolean;
  seqLista: number;
  selecionadaId: string | null;
  detalhe: Demanda | null;
  abaDetalhe: AbaDetalhe;
  modal: Modal | null;
  executando: TipoAcao | null;
  toast: Toast | null;
  seqToast: number;
  erroGeral: string | null;
}>;

export type Msg =
  | Readonly<{ type: "ContextoCarregado"; contexto: Contexto }>
  | Readonly<{ type: "FalhaCarregar"; mensagem: string }>
  | Readonly<{ type: "ServidorEscolhido"; servidorId: string }>
  | Readonly<{ type: "AbaListaEscolhida"; aba: AbaLista }>
  | Readonly<{ type: "BuscaAlterada"; busca: string }>
  | Readonly<{ type: "ListaCarregada"; seq: number; lista: ListaDemandas }>
  | Readonly<{ type: "DemandaEscolhida"; id: string }>
  | Readonly<{ type: "DemandaCarregada"; demanda: Demanda }>
  | Readonly<{ type: "AbaDetalheEscolhida"; aba: AbaDetalhe }>
  | Readonly<{ type: "AcaoClicada"; acao: TipoAcao }>
  | Readonly<{
      type: "CampoAlterado";
      campo: "texto" | "destinoId" | "tipo";
      valor: string;
    }>
  | Readonly<{ type: "ModalConfirmado" }>
  | Readonly<{ type: "ModalFechado" }>
  | Readonly<{ type: "AcaoConcluida"; acao: TipoAcao; demanda: Demanda }>
  | Readonly<{
      type: "AcaoFalhou";
      acao: TipoAcao;
      mensagem: string;
      falhaIA: boolean;
    }>
  | Readonly<{ type: "ToastExpirou"; id: number }>
  | Readonly<{ type: "TeclaPressionada"; tecla: string }>;

export type Efeito =
  | Readonly<{ type: "CarregarContexto" }>
  | Readonly<{
      type: "CarregarLista";
      seq: number;
      secretariaId: string;
      status: Status | undefined;
      busca: string;
    }>
  | Readonly<{ type: "CarregarDemanda"; id: string }>
  | Readonly<{
      type: "ExecutarAcao";
      demandaId: string;
      servidorId: string;
      acao: Acao;
    }>
  | Readonly<{ type: "AgendarFimToast"; id: number }>
  | Readonly<{ type: "Focar"; seletor: string }>;

type T = Transition<Model, Efeito>;

// ---------------------------------------------------------------- helpers puros

export const secretariaAtual = (model: Model): string | undefined =>
  model.contexto?.servidores.find((s) => s.id === model.servidorId)
    ?.secretariaId;

const nomeSecretaria = (model: Model, id: string) =>
  model.contexto?.secretarias.find((s) => s.id === id)?.nome ?? id;

const carregarLista = (model: Model): T => {
  const secretariaId = secretariaAtual(model);
  if (secretariaId === undefined) {
    return [model, []];
  }
  const seq = model.seqLista + 1;
  return [
    { ...model, seqLista: seq, carregandoLista: true },
    [
      {
        type: "CarregarLista",
        seq,
        secretariaId,
        status: model.abaLista === "Todas" ? undefined : model.abaLista,
        busca: model.busca,
      },
    ],
  ];
};

const mostrarToast = (
  model: Model,
  texto: string,
  tipo: Toast["tipo"],
): [Model, Efeito] => {
  const id = model.seqToast + 1;
  return [
    { ...model, seqToast: id, toast: { id, texto, tipo } },
    { type: "AgendarFimToast", id },
  ];
};

const modalValido = (modal: Modal): boolean => {
  const preenchido = (s: string) => s.trim() !== "";
  switch (modal.acao) {
    case "Transferir":
      return (
        preenchido(modal.destinoId) &&
        modal.tipo !== "" &&
        preenchido(modal.texto)
      );
    case "SolicitarDocumentos":
    case "Finalizar":
    case "Reprovar":
      return preenchido(modal.texto);
    case "IniciarAnalise":
    case "IniciarExecucao":
      return true;
  }
};

export const montarAcao = (modal: Modal): Acao | null => {
  switch (modal.acao) {
    case "IniciarAnalise":
      return { _tag: "IniciarAnalise" };
    case "IniciarExecucao":
      return { _tag: "IniciarExecucao" };
    case "SolicitarDocumentos":
      return { _tag: "SolicitarDocumentos", texto: modal.texto };
    case "Finalizar":
      return { _tag: "Finalizar", texto: modal.texto };
    case "Reprovar":
      return { _tag: "Reprovar", motivo: modal.texto };
    case "Transferir":
      return modal.tipo === ""
        ? null
        : {
            _tag: "Transferir",
            destinoId: modal.destinoId,
            tipo: modal.tipo,
            motivo: modal.texto,
          };
  }
};

const toastSucesso = (model: Model, acao: TipoAcao, demanda: Demanda) => {
  switch (acao) {
    case "IniciarAnalise":
      return "Análise iniciada.";
    case "IniciarExecucao":
      return "Execução iniciada.";
    case "SolicitarDocumentos":
      return "Documentos solicitados. Mensagem enviada ao solicitante.";
    case "Finalizar":
      return "Demanda finalizada. Mensagem enviada ao solicitante.";
    case "Reprovar":
      return "Demanda reprovada. Mensagem enviada ao solicitante.";
    case "Transferir":
      return `Demanda transferida para ${nomeSecretaria(model, demanda.secretariaId)}.`;
  }
};

const seletorAcao = (acao: TipoAcao) => `[data-acao="${acao}"]`;

// ---------------------------------------------------------------- update

export const init = (): T => [
  {
    contexto: null,
    servidorId: "",
    abaLista: "Todas",
    busca: "",
    lista: null,
    carregandoLista: false,
    seqLista: 0,
    selecionadaId: null,
    detalhe: null,
    abaDetalhe: "Dados",
    modal: null,
    executando: null,
    toast: null,
    seqToast: 0,
    erroGeral: null,
  },
  [{ type: "CarregarContexto" }],
];

export const update = (model: Model, msg: Msg): T => {
  switch (msg.type) {
    case "ContextoCarregado":
      return carregarLista({
        ...model,
        contexto: msg.contexto,
        servidorId: msg.contexto.servidores[0]?.id ?? "",
        erroGeral: null,
      });
    case "FalhaCarregar":
      return [
        { ...model, carregandoLista: false, erroGeral: msg.mensagem },
        [],
      ];
    case "ServidorEscolhido": {
      const mudouSecretaria =
        model.contexto?.servidores.find((s) => s.id === msg.servidorId)
          ?.secretariaId !== secretariaAtual(model);
      const base = { ...model, servidorId: msg.servidorId };
      return carregarLista(
        mudouSecretaria
          ? { ...base, selecionadaId: null, detalhe: null, modal: null }
          : base,
      );
    }
    case "AbaListaEscolhida":
      return carregarLista({ ...model, abaLista: msg.aba });
    case "BuscaAlterada":
      return carregarLista({ ...model, busca: msg.busca });
    case "ListaCarregada":
      // Respostas fora de ordem (busca digitada rápido) são descartadas.
      return msg.seq === model.seqLista
        ? [
            {
              ...model,
              lista: msg.lista,
              carregandoLista: false,
              erroGeral: null,
            },
            [],
          ]
        : [model, []];
    case "DemandaEscolhida": {
      // Abrir uma demanda só lê; o status não muda.
      const daLista =
        model.lista?.demandas.find((d) => d.id === msg.id) ?? null;
      return [
        {
          ...model,
          selecionadaId: msg.id,
          detalhe: daLista,
          abaDetalhe: "Dados",
          modal: null,
        },
        [{ type: "CarregarDemanda", id: msg.id }],
      ];
    }
    case "DemandaCarregada":
      return msg.demanda.id === model.selecionadaId
        ? [{ ...model, detalhe: msg.demanda }, []]
        : [model, []];
    case "AbaDetalheEscolhida":
      return [{ ...model, abaDetalhe: msg.aba }, []];
    case "AcaoClicada": {
      const demanda = model.detalhe;
      if (demanda === null || model.executando !== null) {
        return [model, []];
      }
      if (precisaModal(msg.acao)) {
        return [
          {
            ...model,
            modal: {
              acao: msg.acao,
              texto: "",
              destinoId: "",
              tipo: "",
              estado: "editando",
              erro: "",
            },
          },
          [{ type: "Focar", seletor: "#modal-primeiro-campo" }],
        ];
      }
      const acao = montarAcao({
        acao: msg.acao,
        texto: "",
        destinoId: "",
        tipo: "",
        estado: "editando",
        erro: "",
      });
      return acao === null
        ? [model, []]
        : [
            { ...model, executando: msg.acao },
            [
              {
                type: "ExecutarAcao",
                demandaId: demanda.id,
                servidorId: model.servidorId,
                acao,
              },
            ],
          ];
    }
    case "CampoAlterado":
      if (model.modal === null || model.modal.estado === "enviando") {
        return [model, []];
      }
      return [
        {
          ...model,
          modal:
            msg.campo === "tipo"
              ? {
                  ...model.modal,
                  tipo:
                    msg.valor === "Encaminhamento incorreto da IA" ||
                    msg.valor === "Dependência de outra secretaria"
                      ? msg.valor
                      : "",
                }
              : { ...model.modal, [msg.campo]: msg.valor },
        },
        [],
      ];
    case "ModalConfirmado": {
      const modal = model.modal;
      const demanda = model.detalhe;
      if (
        modal === null ||
        demanda === null ||
        modal.estado === "enviando" ||
        !modalValido(modal)
      ) {
        return [model, []];
      }
      const acao = montarAcao(modal);
      return acao === null
        ? [model, []]
        : [
            {
              ...model,
              modal: { ...modal, estado: "enviando", erro: "" },
              executando: modal.acao,
            },
            [
              {
                type: "ExecutarAcao",
                demandaId: demanda.id,
                servidorId: model.servidorId,
                acao,
              },
            ],
          ];
    }
    case "ModalFechado":
      if (model.modal === null || model.modal.estado === "enviando") {
        return [model, []];
      }
      return [
        { ...model, modal: null },
        [{ type: "Focar", seletor: seletorAcao(model.modal.acao) }],
      ];
    case "TeclaPressionada":
      return msg.tecla === "Escape"
        ? update(model, { type: "ModalFechado" })
        : [model, []];
    case "AcaoConcluida": {
      const saiuDaFila = msg.demanda.secretariaId !== secretariaAtual(model);
      const [comToast, efeitoToast] = mostrarToast(
        model,
        toastSucesso(model, msg.acao, msg.demanda),
        "sucesso",
      );
      const atualizado: Model = {
        ...comToast,
        modal: null,
        executando: null,
        // Depois de uma transferência o detalhe volta ao estado vazio, sem abrir outra demanda.
        selecionadaId: saiuDaFila ? null : comToast.selecionadaId,
        detalhe: saiuDaFila ? null : msg.demanda,
      };
      const [recarregado, efeitosLista] = carregarLista(atualizado);
      const foco: Efeito = saiuDaFila
        ? { type: "Focar", seletor: "#lista-demandas" }
        : { type: "Focar", seletor: "#detalhe-titulo" };
      return [recarregado, [...efeitosLista, efeitoToast, foco]];
    }
    case "AcaoFalhou": {
      if (model.modal !== null) {
        // Falha (inclusive da IA): nada foi gravado, o modal continua aberto com o texto.
        return [
          {
            ...model,
            executando: null,
            modal: { ...model.modal, estado: "erro", erro: msg.mensagem },
          },
          [],
        ];
      }
      const [comToast, efeitoToast] = mostrarToast(model, msg.mensagem, "erro");
      return [{ ...comToast, executando: null }, [efeitoToast]];
    }
    case "ToastExpirou":
      return model.toast?.id === msg.id
        ? [{ ...model, toast: null }, []]
        : [model, []];
  }
};

// ---------------------------------------------------------------- view

const on = bindEvents<Msg>();

const slug = (status: Status) =>
  status
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "-");

const etiqueta = (status: Status): VNode<Model> =>
  h("span", { class: ["etiqueta", `status-${slug(status)}`] }, status);

const formatarData = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

export const tempoDeEspera = (desde: string, agora: string): string => {
  const minutos = Math.max(
    0,
    Math.floor((Date.parse(agora) - Date.parse(desde)) / 60_000),
  );
  if (minutos < 60)
    return minutos <= 1 ? "há 1 minuto" : `há ${minutos} minutos`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return horas === 1 ? "há 1 hora" : `há ${horas} horas`;
  const dias = Math.floor(horas / 24);
  return dias === 1 ? "há 1 dia" : `há ${dias} dias`;
};

export const mascararCpf = (cpf: string) => {
  const digitos = cpf.replace(/\D/g, "");
  return digitos.length === 11 ? `***.${digitos.slice(3, 6)}.***-**` : "***";
};

const icone = (nome: string, rotulo?: string): VNode<Model> =>
  h("i", {
    class: `fas fa-${nome}`,
    "aria-hidden": rotulo === undefined ? "true" : "false",
    ...(rotulo === undefined ? {} : { "aria-label": rotulo, role: "img" }),
  });

const viewCabecalho = (model: Model): VNode<Model> => {
  const servidores = model.contexto?.servidores ?? [];
  const atual = servidores.find((s) => s.id === model.servidorId);
  return h("header", { class: "cabecalho" }, [
    h("div", { class: "cabecalho-marca" }, [
      h("span", { class: "cabecalho-logo" }, [icone("landmark")]),
      h("div", {}, [
        h("strong", {}, "Prefeitura de Florianópolis"),
        h("span", { class: "cabecalho-subtitulo" }, "Atendimento de demandas"),
      ]),
    ]),
    h("div", { class: "cabecalho-usuario" }, [
      h("label", { for: "seletor-servidor", class: "rotulo-pequeno" }, [
        "Atuando como ",
        h("span", { class: "tag-demo" }, "demo"),
      ]),
      h(
        "select",
        {
          id: "seletor-servidor",
          class: "campo",
          value: model.servidorId,
          onInput: on.inputChanged((servidorId) => ({
            type: "ServidorEscolhido",
            servidorId,
          })),
        },
        servidores.map((s) =>
          h(
            "option",
            { value: s.id, selected: s.id === model.servidorId },
            `${s.nome} · ${nomeSecretaria(model, s.secretariaId)}`,
          ),
        ),
      ),
      atual === undefined
        ? null
        : h("span", { class: "cabecalho-nome" }, [
            icone("user-circle"),
            " ",
            atual.nome,
          ]),
    ]),
  ]);
};

const viewAbasLista = (model: Model): VNode<Model> => {
  const contagem = (aba: AbaLista) =>
    aba === "Todas"
      ? (model.lista?.total ?? 0)
      : (model.lista?.contagens.find((c) => c.status === aba)?.total ?? 0);
  const abas: ReadonlyArray<AbaLista> = ["Todas", ...TODOS_STATUS];
  return h(
    "div",
    { class: "abas-status", role: "group", "aria-label": "Filtrar por status" },
    abas.map((aba) =>
      h(
        "button",
        {
          type: "button",
          class: ["aba-status", { ativa: model.abaLista === aba }],
          "aria-pressed": model.abaLista === aba ? "true" : "false",
          onClick: on.clicked({ type: "AbaListaEscolhida", aba }),
        },
        [aba, " ", h("span", { class: "contador" }, String(contagem(aba)))],
      ),
    ),
  );
};

const viewCartao = (model: Model, d: Demanda): VNode<Model> => {
  const agora = model.lista?.agora ?? d.criadaEm;
  const selecionada = d.id === model.selecionadaId;
  return h("li", { key: d.id }, [
    h(
      "button",
      {
        type: "button",
        class: [
          "cartao",
          { selecionado: selecionada, "pede-acao": pedeAcao(d.status) },
        ],
        "aria-current": selecionada ? "true" : "false",
        onClick: on.clicked({ type: "DemandaEscolhida", id: d.id }),
      },
      [
        h("span", { class: "cartao-linha" }, [
          h("span", { class: "cartao-protocolo" }, [
            pedeAcao(d.status)
              ? h("span", {
                  class: "ponto-destaque",
                  "aria-label": "Pede ação",
                  role: "img",
                })
              : null,
            d.protocolo,
          ]),
          etiqueta(d.status),
        ]),
        h("span", { class: "cartao-linha cartao-meta" }, [
          h("strong", {}, d.solicitante.nome),
          h(
            "span",
            {},
            ` · ${d.categoria} · ${tempoDeEspera(d.criadaEm, agora)}`,
          ),
        ]),
        h("span", { class: "cartao-resumo" }, d.resumoIA),
        h("span", { class: "cartao-rodape" }, [
          h("span", {}, [
            icone("map-marker-alt"),
            " ",
            d.solicitante.endereco.bairro,
          ]),
          h("span", {}, [
            icone("paperclip"),
            " ",
            `${d.anexos.length} ${d.anexos.length === 1 ? "anexo" : "anexos"}`,
          ]),
        ]),
      ],
    ),
  ]);
};

const viewLista = (model: Model): VNode<Model> => {
  const demandas = model.lista?.demandas ?? [];
  const vazia =
    model.busca.trim() !== ""
      ? `Nenhum resultado para "${model.busca.trim()}".`
      : model.abaLista === "Todas"
        ? "Nenhuma demanda para esta secretaria."
        : `Nenhuma demanda com status "${model.abaLista}".`;
  return h(
    "section",
    { class: "coluna-lista", "aria-label": "Caixa de entrada" },
    [
      h("div", { class: "busca" }, [
        h(
          "label",
          { for: "campo-busca", class: "rotulo-pequeno" },
          "Buscar por protocolo ou nome",
        ),
        h("div", { class: "busca-campo" }, [
          icone("search"),
          h("input", {
            id: "campo-busca",
            class: "campo",
            type: "search",
            placeholder: "Ex.: 2025-004801 ou Marcos",
            value: model.busca,
            onInput: on.inputChanged((busca) => ({
              type: "BuscaAlterada",
              busca,
            })),
          }),
        ]),
      ]),
      viewAbasLista(model),
      model.erroGeral === null
        ? null
        : h("p", { class: "alerta-erro", role: "alert" }, model.erroGeral),
      model.lista !== null && demandas.length === 0
        ? h("p", { class: "lista-vazia" }, vazia)
        : h(
            "ul",
            {
              id: "lista-demandas",
              class: "lista",
              tabindex: "-1",
              "aria-busy": model.carregandoLista ? "true" : "false",
            },
            demandas.map((d) => viewCartao(model, d)),
          ),
    ],
  );
};

const viewBarraAcoes = (model: Model, d: Demanda): VNode<Model> => {
  const acoes = acoesDisponiveis(d.status);
  const principal = acaoPrincipal(d.status);
  if (acoes.length === 0) {
    return h("div", { class: "barra-acoes" }, [
      h(
        "p",
        { class: "barra-acoes-final" },
        `Demanda ${d.status.toLowerCase()}. Nenhuma ação disponível.`,
      ),
    ]);
  }
  const ordenadas =
    principal === null
      ? acoes
      : [principal, ...acoes.filter((a) => a !== principal)];
  return h(
    "div",
    { class: "barra-acoes", role: "toolbar", "aria-label": "Ações da demanda" },
    ordenadas.map((acao) =>
      h(
        "button",
        {
          type: "button",
          "data-acao": acao,
          class: [
            "botao",
            acao === principal ? "botao-primario" : "botao-secundario",
            { "botao-perigo": acao === "Reprovar" && acao !== principal },
          ],
          disabled: model.executando !== null,
          onClick: on.clicked({ type: "AcaoClicada", acao }),
        },
        model.executando === acao && model.modal === null
          ? [icone("spinner fa-spin"), " ", ROTULO_ACAO[acao]]
          : ROTULO_ACAO[acao],
      ),
    ),
  );
};

const campoInfo = (rotulo: string, valor: string): VNode<Model> =>
  h("div", { class: "info" }, [h("dt", {}, rotulo), h("dd", {}, valor)]);

const viewAnexoCartao = (a: Anexo): VNode<Model> =>
  h("div", { class: "anexo", key: a.id }, [
    icone(
      a.tipo.startsWith("image/")
        ? "file-image"
        : a.tipo === "application/pdf"
          ? "file-pdf"
          : "file",
    ),
    h("span", { class: "anexo-nome" }, [
      a.nomeArquivo,
      h("small", {}, ` ${a.tipo}`),
    ]),
    h(
      "a",
      {
        class: "botao botao-terciario",
        href: a.url,
        download: a.nomeArquivo,
        "aria-label": `Baixar ${a.nomeArquivo}`,
      },
      [icone("download"), " Baixar"],
    ),
  ]);

const viewDados = (d: Demanda): VNode<Model> =>
  h("div", { class: "dados" }, [
    h("section", { class: "bloco" }, [
      h("h3", {}, "Pedido do solicitante"),
      h("blockquote", { class: "texto-original" }, d.textoOriginal),
    ]),
    h("section", { class: "bloco bloco-ia" }, [
      h("h3", {}, [icone("robot"), " Resumo da IA"]),
      h("p", {}, d.resumoIA),
      h("p", { class: "classificacao" }, [
        "Classificação: ",
        h("strong", {}, d.classificacaoIA),
      ]),
    ]),
    h("section", { class: "bloco" }, [
      h("h3", {}, "Solicitante"),
      h("dl", { class: "grade-info" }, [
        campoInfo("Nome", d.solicitante.nome),
        campoInfo("CPF", mascararCpf(d.solicitante.cpf)),
        campoInfo("Telefone", d.solicitante.telefone),
        campoInfo("E-mail", d.solicitante.email),
        campoInfo(
          "Endereço",
          `${d.solicitante.endereco.logradouro}, ${d.solicitante.endereco.numero} · ${d.solicitante.endereco.bairro} · ${d.solicitante.endereco.cidade}`,
        ),
      ]),
    ]),
    h("section", { class: "bloco" }, [
      h("h3", {}, `Anexos (${d.anexos.length})`),
      d.anexos.length === 0
        ? h("p", { class: "texto-suave" }, "Nenhum anexo.")
        : h("div", { class: "lista-anexos" }, d.anexos.map(viewAnexoCartao)),
    ]),
  ]);

const viewItem = (item: ItemLinhaDoTempo): VNode<Model> => {
  switch (item._tag) {
    case "MensagemSolicitante":
      return h("li", { key: item.id, class: "item item-solicitante" }, [
        h("div", { class: "balao" }, [
          h("span", { class: "autor" }, [icone("user"), " Solicitante"]),
          h("p", {}, item.texto),
          item.anexos.length === 0
            ? null
            : h(
                "div",
                { class: "lista-anexos" },
                item.anexos.map(viewAnexoCartao),
              ),
          h("time", { datetime: item.em }, formatarData(item.em)),
        ]),
      ]);
    case "MensagemIA":
      return h("li", { key: item.id, class: "item item-ia" }, [
        h("div", { class: "balao" }, [
          h("span", { class: "autor" }, [
            icone("robot"),
            item.acao === null ? " IA" : " IA · enviada ao solicitante",
          ]),
          h("p", {}, item.texto),
          h("time", { datetime: item.em }, formatarData(item.em)),
        ]),
      ]);
    case "TextoInterno":
      return h("li", { key: item.id, class: "item item-interno" }, [
        h("div", { class: "balao" }, [
          h("span", { class: "autor" }, [
            h("span", { class: "tag-interno" }, "Interno"),
            ` ${item.servidorNome} · ${item.acao}`,
          ]),
          h("p", {}, item.texto),
          h("time", { datetime: item.em }, formatarData(item.em)),
        ]),
      ]);
    case "EventoStatus":
      return h("li", { key: item.id, class: "item item-evento" }, [
        h(
          "p",
          {},
          `${item.servidorNome} · ${item.de === null ? "" : `${item.de} → `}${item.para} · ${formatarData(item.em)}`,
        ),
      ]);
    case "EventoTransferencia":
      return h(
        "li",
        { key: item.id, class: "item item-evento item-transferencia" },
        [
          h("p", {}, [
            icone("exchange-alt"),
            ` ${item.servidorNome} transferiu de ${item.origemNome} para ${item.destinoNome} · ${formatarData(item.em)}`,
          ]),
          h("p", {}, [h("strong", {}, item.tipo), `: ${item.motivo}`]),
        ],
      );
  }
};

const viewConversa = (d: Demanda): VNode<Model> =>
  h(
    "ol",
    { class: "linha-do-tempo", "aria-label": "Linha do tempo" },
    d.linhaDoTempo.toSorted((a, b) => a.em.localeCompare(b.em)).map(viewItem),
  );

const viewDetalhe = (model: Model): VNode<Model> => {
  const d = model.detalhe;
  if (d === null) {
    return h(
      "section",
      {
        class: "coluna-detalhe detalhe-vazio",
        "aria-label": "Detalhe da demanda",
      },
      [icone("inbox"), h("p", {}, "Selecione uma demanda")],
    );
  }
  const abas: ReadonlyArray<AbaDetalhe> = ["Dados", "Conversa"];
  return h(
    "section",
    { class: "coluna-detalhe", "aria-label": "Detalhe da demanda" },
    [
      h("div", { class: "detalhe-topo" }, [
        h("div", { class: "detalhe-identificacao" }, [
          h("h2", { id: "detalhe-titulo", tabindex: "-1" }, [
            `Protocolo ${d.protocolo} `,
            etiqueta(d.status),
          ]),
          h(
            "p",
            { class: "texto-suave" },
            `${d.categoria} · ${nomeSecretaria(model, d.secretariaId)} · aberta em ${formatarData(d.criadaEm)}`,
          ),
        ]),
        viewBarraAcoes(model, d),
      ]),
      h(
        "div",
        {
          class: "abas-detalhe",
          role: "tablist",
          "aria-label": "Seções da demanda",
        },
        abas.map((aba) =>
          h(
            "button",
            {
              type: "button",
              role: "tab",
              id: `aba-${aba}`,
              class: ["aba-detalhe", { ativa: model.abaDetalhe === aba }],
              "aria-selected": model.abaDetalhe === aba ? "true" : "false",
              "aria-controls": "painel-detalhe",
              onClick: on.clicked({ type: "AbaDetalheEscolhida", aba }),
            },
            aba,
          ),
        ),
      ),
      h(
        "div",
        {
          id: "painel-detalhe",
          class: "painel-detalhe",
          role: "tabpanel",
          "aria-labelledby": `aba-${model.abaDetalhe}`,
        },
        [model.abaDetalhe === "Dados" ? viewDados(d) : viewConversa(d)],
      ),
    ],
  );
};

const TITULO_MODAL: Readonly<Record<TipoAcao, string>> = {
  IniciarAnalise: "Iniciar análise",
  IniciarExecucao: "Iniciar execução",
  SolicitarDocumentos: "Solicitar documentos",
  Finalizar: "Finalizar demanda",
  Reprovar: "Reprovar demanda",
  Transferir: "Transferir demanda",
};

const ROTULO_TEXTO: Readonly<Record<TipoAcao, string>> = {
  IniciarAnalise: "",
  IniciarExecucao: "",
  SolicitarDocumentos:
    "O que falta? (a IA escreve a mensagem para o solicitante)",
  Finalizar: "Texto de finalização (enviado ao solicitante pela IA)",
  Reprovar: "Motivo da reprovação (enviado ao solicitante pela IA)",
  Transferir: "Motivo da transferência",
};

const viewModal = (model: Model): VNode<Model> | null => {
  const modal = model.modal;
  if (modal === null) return null;
  const enviando = modal.estado === "enviando";
  const atual = secretariaAtual(model);
  const destinos = (model.contexto?.secretarias ?? []).filter(
    (s) => s.id !== atual,
  );
  const campoTexto = h("div", { class: "campo-grupo" }, [
    h(
      "label",
      {
        for:
          modal.acao === "Transferir" ? "modal-texto" : "modal-primeiro-campo",
      },
      [
        ROTULO_TEXTO[modal.acao],
        h("span", { class: "obrigatorio", "aria-hidden": "true" }, " *"),
      ],
    ),
    h("textarea", {
      id: modal.acao === "Transferir" ? "modal-texto" : "modal-primeiro-campo",
      class: "campo",
      rows: 5,
      required: true,
      disabled: enviando,
      value: modal.texto,
      onInput: on.inputChanged((valor) => ({
        type: "CampoAlterado",
        campo: "texto",
        valor,
      })),
    }),
  ]);
  const camposTransferencia =
    modal.acao !== "Transferir"
      ? []
      : [
          h("div", { class: "campo-grupo" }, [
            h("label", { for: "modal-primeiro-campo" }, [
              "Secretaria de destino",
              h("span", { class: "obrigatorio", "aria-hidden": "true" }, " *"),
            ]),
            h(
              "select",
              {
                id: "modal-primeiro-campo",
                class: "campo",
                required: true,
                disabled: enviando,
                value: modal.destinoId,
                onInput: on.inputChanged((valor) => ({
                  type: "CampoAlterado",
                  campo: "destinoId",
                  valor,
                })),
              },
              [
                h("option", { value: "" }, "Selecione…"),
                ...destinos.map((s) => h("option", { value: s.id }, s.nome)),
              ],
            ),
          ]),
          h("div", { class: "campo-grupo" }, [
            h("label", { for: "modal-tipo" }, [
              "Tipo da transferência",
              h("span", { class: "obrigatorio", "aria-hidden": "true" }, " *"),
            ]),
            h(
              "select",
              {
                id: "modal-tipo",
                class: "campo",
                required: true,
                disabled: enviando,
                value: modal.tipo,
                onInput: on.inputChanged((valor) => ({
                  type: "CampoAlterado",
                  campo: "tipo",
                  valor,
                })),
              },
              [
                h("option", { value: "" }, "Selecione…"),
                h(
                  "option",
                  { value: "Encaminhamento incorreto da IA" },
                  "Encaminhamento incorreto da IA",
                ),
                h(
                  "option",
                  { value: "Dependência de outra secretaria" },
                  "Dependência de outra secretaria",
                ),
              ],
            ),
          ]),
        ];
  const perigo = modal.acao === "Reprovar";
  return h("div", { class: "fundo-modal" }, [
    h(
      "div",
      {
        class: "modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "modal-titulo",
      },
      [
        h("form", { onSubmit: on.submitted({ type: "ModalConfirmado" }) }, [
          h("h2", { id: "modal-titulo" }, TITULO_MODAL[modal.acao]),
          geraMensagem(modal.acao)
            ? h("p", { class: "texto-suave" }, [
                icone("robot"),
                " A IA vai gerar a mensagem a partir do seu texto e enviá-la direto ao solicitante.",
              ])
            : h(
                "p",
                { class: "texto-suave" },
                "O solicitante não é avisado da transferência.",
              ),
          ...camposTransferencia,
          campoTexto,
          modal.estado === "erro"
            ? h("p", { class: "alerta-erro", role: "alert" }, modal.erro)
            : null,
          h("div", { class: "modal-rodape" }, [
            h(
              "button",
              {
                type: "button",
                class: "botao botao-secundario",
                disabled: enviando,
                onClick: on.clicked({ type: "ModalFechado" }),
              },
              "Cancelar",
            ),
            h(
              "button",
              {
                type: "submit",
                class: [
                  "botao",
                  perigo ? "botao-perigo-solido" : "botao-primario",
                ],
                disabled: enviando || !modalValido(modal),
                "aria-busy": enviando ? "true" : "false",
              },
              enviando
                ? [
                    icone("spinner fa-spin"),
                    geraMensagem(modal.acao)
                      ? " Gerando mensagem..."
                      : " Enviando...",
                  ]
                : modal.estado === "erro"
                  ? "Tentar novamente"
                  : TITULO_MODAL[modal.acao],
            ),
          ]),
        ]),
      ],
    ),
  ]);
};

const viewToast = (model: Model): VNode<Model> =>
  h(
    "div",
    { class: "area-toast", role: "status", "aria-live": "polite" },
    model.toast === null
      ? []
      : [
          h(
            "div",
            {
              key: model.toast.id,
              class: ["toast", `toast-${model.toast.tipo}`],
            },
            [
              icone(
                model.toast.tipo === "sucesso"
                  ? "check-circle"
                  : "exclamation-triangle",
              ),
              " ",
              model.toast.texto,
            ],
          ),
        ],
  );

export const view = (model: Model): VNode<Model> =>
  h("div", { class: "app" }, [
    // Com o modal aberto, o resto da tela fica inerte: o foco do teclado fica preso no modal.
    h("div", { class: "app-conteudo", inert: model.modal !== null }, [
      viewCabecalho(model),
      h("main", { class: "caixa-de-entrada" }, [
        viewLista(model),
        viewDetalhe(model),
      ]),
    ]),
    viewModal(model),
    viewToast(model),
  ]);

const subscriptions = (
  model: Model,
): ReadonlyArray<ProgramSubscription<Msg>> =>
  model.modal === null
    ? []
    : [keyPressed<Msg>((tecla) => ({ type: "TeclaPressionada", tecla }))];

export const programa = defineProgram<undefined, Model, Msg, Efeito>({
  init,
  update: (model, msg) => update(model, msg),
  view,
  subscriptions,
});
