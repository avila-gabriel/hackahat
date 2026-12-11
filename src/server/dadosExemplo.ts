// Dados de exemplo carregados no banco em memória a cada vez que o servidor sobe.
import type {
  Anexo,
  Demanda,
  ItemLinhaDoTempo,
  Secretaria,
  Servidor,
  Status,
} from "../domain/modelo.ts";

export const SECRETARIAS: ReadonlyArray<Secretaria> = [
  { id: "infra", nome: "Infraestrutura e Manutenção" },
  { id: "floram", nome: "FLORAM" },
];

export const SERVIDORES: ReadonlyArray<Servidor> = [
  { id: "ana", nome: "Ana Paula Ramos", secretariaId: "infra" },
  { id: "carlos", nome: "Carlos Mendes", secretariaId: "infra" },
  { id: "juliana", nome: "Juliana Costa", secretariaId: "floram" },
];

/** Conteúdo fictício servido no download de cada anexo. */
export const CONTEUDO_ANEXO = (anexo: Anexo): string =>
  `Arquivo fictício de demonstração\nNome: ${anexo.nomeArquivo}\nTipo: ${anexo.tipo}\nEnviado em: ${anexo.enviadoEm}\n`;

type Base = Readonly<{
  num: number;
  horasAtras: number;
  secretariaId: string;
  categoria: string;
  status: Status;
  pedido: string;
  respostaIA: string;
  resumo: string;
  classificacao: string;
  solicitante: Demanda["solicitante"];
  anexos?: ReadonlyArray<Readonly<{ nome: string; tipo: string }>>;
  extra?: (
    em: (horasDepois: number) => string,
  ) => ReadonlyArray<ItemLinhaDoTempo>;
}>;

const pessoa = (
  nome: string,
  cpf: string,
  telefone: string,
  logradouro: string,
  numero: string,
  bairro: string,
): Demanda["solicitante"] => ({
  nome,
  cpf,
  telefone,
  email: `${nome.split(" ")[0]?.toLowerCase() ?? "contato"}@email.com`,
  endereco: { logradouro, numero, bairro, cidade: "Florianópolis" },
});

const BASES: ReadonlyArray<Base> = [
  {
    num: 1,
    horasAtras: 30,
    secretariaId: "infra",
    categoria: "Pavimentação",
    status: "Nova",
    pedido:
      "Tem um buraco enorme na rua em frente à minha casa, já estourou o pneu de dois carros essa semana.",
    respostaIA:
      "Entendi. Vou registrar uma solicitação de reparo de pavimento para a Secretaria de Infraestrutura e Manutenção.",
    resumo:
      "Buraco grande na pista em frente ao número 120 da Rua Lauro Linhares, causando danos a veículos.",
    classificacao: "Reparo de pavimento · via urbana",
    solicitante: pessoa(
      "Marcos Oliveira",
      "123.456.789-01",
      "(48) 99812-3344",
      "Rua Lauro Linhares",
      "120",
      "Trindade",
    ),
  },
  {
    num: 2,
    horasAtras: 6,
    secretariaId: "infra",
    categoria: "Iluminação pública",
    status: "Nova",
    pedido:
      "O poste da esquina está apagado há uma semana, a rua fica muito escura e perigosa à noite.",
    respostaIA:
      "Obrigado pelo aviso. Vou encaminhar a troca de lâmpada para a equipe de manutenção.",
    resumo: "Poste apagado há uma semana na esquina da Rua Bocaiúva.",
    classificacao: "Iluminação pública · lâmpada queimada",
    solicitante: pessoa(
      "Fernanda Lima",
      "234.567.890-12",
      "(48) 99633-1020",
      "Rua Bocaiúva",
      "45",
      "Centro",
    ),
  },
  {
    num: 3,
    horasAtras: 72,
    secretariaId: "infra",
    categoria: "Calçadas",
    status: "Em análise",
    pedido:
      "A calçada da escola está toda quebrada, as crianças tropeçam toda hora. Preciso que arrumem.",
    respostaIA:
      "Registrei o pedido de reparo da calçada em frente à escola. Você pode enviar fotos se quiser.",
    resumo:
      "Calçada danificada em frente a escola municipal no Saco dos Limões.",
    classificacao: "Calçadas · reparo · área escolar",
    solicitante: pessoa(
      "Rosa Martins",
      "345.678.901-23",
      "(48) 99120-7788",
      "Rua João Motta Espezim",
      "300",
      "Saco dos Limões",
    ),
    anexos: [{ nome: "calcada-escola.jpg", tipo: "image/jpeg" }],
    extra: (em) => [
      {
        _tag: "EventoStatus",
        id: "",
        em: em(20),
        de: "Nova",
        para: "Em análise",
        servidorNome: "Ana Paula Ramos",
      },
    ],
  },
  {
    num: 4,
    horasAtras: 120,
    secretariaId: "infra",
    categoria: "Drenagem",
    status: "Aguardando documentos",
    pedido:
      "O bueiro da minha rua entope sempre que chove e a água invade as casas.",
    respostaIA:
      "Vou registrar a solicitação de desobstrução e avaliação da drenagem da sua rua.",
    resumo: "Bueiro entupido causando alagamento recorrente em residências.",
    classificacao: "Drenagem · desobstrução de bueiro",
    solicitante: pessoa(
      "João Pereira",
      "456.789.012-34",
      "(48) 98877-5566",
      "Servidão dos Lírios",
      "18",
      "Ingleses",
    ),
    extra: (em) => [
      {
        _tag: "EventoStatus",
        id: "",
        em: em(10),
        de: "Nova",
        para: "Em análise",
        servidorNome: "Carlos Mendes",
      },
      {
        _tag: "TextoInterno",
        id: "",
        em: em(12),
        texto:
          "Precisamos de fotos do bueiro e de um comprovante de residência para confirmar o endereço.",
        acao: "Solicitar documentos",
        servidorNome: "Carlos Mendes",
      },
      {
        _tag: "MensagemIA",
        id: "",
        em: em(12),
        texto:
          "Olá, João! Para darmos andamento à sua solicitação, precisamos de: fotos do bueiro e um comprovante de residência. Você pode enviar por aqui mesmo.",
        acao: "Solicitar documentos",
      },
      {
        _tag: "EventoStatus",
        id: "",
        em: em(12),
        de: "Em análise",
        para: "Aguardando documentos",
        servidorNome: "Carlos Mendes",
      },
    ],
  },
  {
    num: 5,
    horasAtras: 96,
    secretariaId: "infra",
    categoria: "Drenagem",
    status: "Devolvida",
    pedido: "A boca de lobo da minha rua está quebrada e sem grade.",
    respostaIA: "Registrei a solicitação de reparo da boca de lobo.",
    resumo: "Boca de lobo quebrada e sem grade, risco para pedestres.",
    classificacao: "Drenagem · reparo de boca de lobo",
    solicitante: pessoa(
      "Patrícia Souza",
      "567.890.123-45",
      "(48) 99744-2211",
      "Rua Desembargador Vitor Lima",
      "260",
      "Carvoeira",
    ),
    extra: (em) => [
      {
        _tag: "EventoStatus",
        id: "",
        em: em(4),
        de: "Nova",
        para: "Em análise",
        servidorNome: "Ana Paula Ramos",
      },
      {
        _tag: "TextoInterno",
        id: "",
        em: em(5),
        texto: "Pedir foto do local para avaliar o tamanho da abertura.",
        acao: "Solicitar documentos",
        servidorNome: "Ana Paula Ramos",
      },
      {
        _tag: "MensagemIA",
        id: "",
        em: em(5),
        texto:
          "Olá, Patrícia! Para avaliarmos o reparo, envie uma foto da boca de lobo mostrando a abertura.",
        acao: "Solicitar documentos",
      },
      {
        _tag: "EventoStatus",
        id: "",
        em: em(5),
        de: "Em análise",
        para: "Aguardando documentos",
        servidorNome: "Ana Paula Ramos",
      },
      {
        _tag: "MensagemSolicitante",
        id: "",
        em: em(40),
        texto: "Segue a foto da boca de lobo.",
        anexos: [anexo(5, 2, "boca-de-lobo.jpg", "image/jpeg", em(40))],
      },
      {
        _tag: "EventoStatus",
        id: "",
        em: em(40),
        de: "Aguardando documentos",
        para: "Devolvida",
        servidorNome: "Sistema",
      },
    ],
  },
  {
    num: 6,
    horasAtras: 240,
    secretariaId: "infra",
    categoria: "Pavimentação",
    status: "Em execução",
    pedido: "A rua inteira precisa de recapeamento, está cheia de remendos.",
    respostaIA: "Vou registrar a solicitação de recapeamento da via.",
    resumo: "Pedido de recapeamento de via com muitos remendos.",
    classificacao: "Pavimentação · recapeamento",
    solicitante: pessoa(
      "Luiz Carvalho",
      "678.901.234-56",
      "(48) 99955-6677",
      "Rua Rui Barbosa",
      "512",
      "Agronômica",
    ),
    extra: (em) => [
      {
        _tag: "EventoStatus",
        id: "",
        em: em(24),
        de: "Nova",
        para: "Em análise",
        servidorNome: "Carlos Mendes",
      },
      {
        _tag: "EventoStatus",
        id: "",
        em: em(72),
        de: "Em análise",
        para: "Em execução",
        servidorNome: "Carlos Mendes",
      },
    ],
  },
  {
    num: 7,
    horasAtras: 300,
    secretariaId: "infra",
    categoria: "Sinalização",
    status: "Finalizada",
    pedido: "A faixa de pedestres da frente do posto de saúde apagou.",
    respostaIA: "Registrei o pedido de repintura da faixa de pedestres.",
    resumo: "Repintura de faixa de pedestres em frente ao posto de saúde.",
    classificacao: "Sinalização viária · repintura",
    solicitante: pessoa(
      "Beatriz Nunes",
      "789.012.345-67",
      "(48) 99211-4433",
      "Rodovia Admar Gonzaga",
      "1200",
      "Itacorubi",
    ),
    extra: (em) => [
      {
        _tag: "EventoStatus",
        id: "",
        em: em(10),
        de: "Nova",
        para: "Em análise",
        servidorNome: "Ana Paula Ramos",
      },
      {
        _tag: "TextoInterno",
        id: "",
        em: em(100),
        texto: "Faixa repintada pela equipe de sinalização em 12/05.",
        acao: "Finalizar",
        servidorNome: "Ana Paula Ramos",
      },
      {
        _tag: "MensagemIA",
        id: "",
        em: em(100),
        texto:
          "Olá, Beatriz! Sua solicitação foi finalizada. Segue o texto de finalização do servidor responsável: Faixa repintada pela equipe de sinalização em 12/05.",
        acao: "Finalizar",
      },
      {
        _tag: "EventoStatus",
        id: "",
        em: em(100),
        de: "Em análise",
        para: "Finalizada",
        servidorNome: "Ana Paula Ramos",
      },
    ],
  },
  {
    num: 8,
    horasAtras: 200,
    secretariaId: "infra",
    categoria: "Obras",
    status: "Reprovada",
    pedido: "Quero que a prefeitura construa um muro no meu terreno.",
    respostaIA: "Registrei a sua solicitação para análise da secretaria.",
    resumo: "Pedido de construção de muro em terreno particular.",
    classificacao: "Obras · imóvel particular",
    solicitante: pessoa(
      "Ricardo Alves",
      "890.123.456-78",
      "(48) 99300-1122",
      "Rua das Gaivotas",
      "77",
      "Campeche",
    ),
    extra: (em) => [
      {
        _tag: "EventoStatus",
        id: "",
        em: em(8),
        de: "Nova",
        para: "Em análise",
        servidorNome: "Carlos Mendes",
      },
      {
        _tag: "TextoInterno",
        id: "",
        em: em(30),
        texto:
          "Obra em imóvel particular não é atribuição da prefeitura. Orientar a buscar profissional particular.",
        acao: "Reprovar",
        servidorNome: "Carlos Mendes",
      },
      {
        _tag: "MensagemIA",
        id: "",
        em: em(30),
        texto:
          "Olá, Ricardo. Infelizmente sua solicitação foi reprovada. Motivo informado pelo servidor responsável: obras em imóvel particular não são atribuição da prefeitura. Recomendamos procurar um profissional particular.",
        acao: "Reprovar",
      },
      {
        _tag: "EventoStatus",
        id: "",
        em: em(30),
        de: "Em análise",
        para: "Reprovada",
        servidorNome: "Carlos Mendes",
      },
    ],
  },
  {
    num: 9,
    horasAtras: 50,
    secretariaId: "infra",
    categoria: "Limpeza de vias",
    status: "Transferida",
    pedido:
      "Caiu uma árvore na rua depois da chuva e está bloqueando a passagem dos carros.",
    respostaIA:
      "Vou registrar a solicitação de remoção de árvore caída para a FLORAM.",
    resumo: "Árvore caída bloqueando a via após temporal.",
    classificacao: "Remoção de árvore caída · via bloqueada",
    solicitante: pessoa(
      "Sônia Ribeiro",
      "901.234.567-89",
      "(48) 99677-8899",
      "Rua Capitão Romualdo de Barros",
      "900",
      "Carvoeira",
    ),
    extra: (em) => [
      {
        _tag: "EventoTransferencia",
        id: "",
        em: em(3),
        origemId: "floram",
        origemNome: "FLORAM",
        destinoId: "infra",
        destinoNome: "Infraestrutura e Manutenção",
        tipo: "Encaminhamento incorreto da IA",
        motivo:
          "Remoção de árvore caída na via é feita pela equipe de manutenção de vias, não pela FLORAM.",
        servidorNome: "Juliana Costa",
      },
    ],
  },
  {
    num: 10,
    horasAtras: 20,
    secretariaId: "floram",
    categoria: "Arborização",
    status: "Nova",
    pedido:
      "A árvore na frente de casa está com galhos encostando nos fios de luz.",
    respostaIA: "Vou encaminhar a solicitação de poda para a FLORAM.",
    resumo: "Galhos de árvore encostando na rede elétrica.",
    classificacao: "Arborização · poda preventiva",
    solicitante: pessoa(
      "Helena Duarte",
      "012.345.678-90",
      "(48) 99566-3322",
      "Rua Tenente Silveira",
      "15",
      "Centro",
    ),
  },
  {
    num: 11,
    horasAtras: 80,
    secretariaId: "floram",
    categoria: "Fiscalização ambiental",
    status: "Em análise",
    pedido:
      "Estão cortando a vegetação da restinga perto da praia, acho que é ilegal.",
    respostaIA:
      "Registrei a denúncia de supressão de vegetação de restinga para a FLORAM.",
    resumo: "Denúncia de corte de vegetação de restinga próximo à praia.",
    classificacao: "Fiscalização · supressão de vegetação",
    solicitante: pessoa(
      "André Silveira",
      "135.792.468-00",
      "(48) 99433-2200",
      "Servidão Família Nunes",
      "5",
      "Rio Vermelho",
    ),
    anexos: [
      { nome: "restinga-1.jpg", tipo: "image/jpeg" },
      { nome: "restinga-2.jpg", tipo: "image/jpeg" },
    ],
    extra: (em) => [
      {
        _tag: "EventoStatus",
        id: "",
        em: em(6),
        de: "Nova",
        para: "Em análise",
        servidorNome: "Juliana Costa",
      },
    ],
  },
  {
    num: 12,
    horasAtras: 60,
    secretariaId: "floram",
    categoria: "Licenciamento ambiental",
    status: "Transferida",
    pedido:
      "Quero fazer uma obra de drenagem no meu loteamento e preciso saber o que fazer.",
    respostaIA:
      "Vou registrar a solicitação de orientação sobre a obra de drenagem.",
    resumo: "Obra de drenagem em loteamento que precisa de licença ambiental.",
    classificacao: "Drenagem · loteamento",
    solicitante: pessoa(
      "Cláudia Ferreira",
      "246.813.579-11",
      "(48) 99888-4411",
      "Rua Jornalista Manoel de Menezes",
      "800",
      "Lagoa da Conceição",
    ),
    anexos: [{ nome: "projeto-drenagem.pdf", tipo: "application/pdf" }],
    extra: (em) => [
      {
        _tag: "EventoStatus",
        id: "",
        em: em(5),
        de: "Nova",
        para: "Em análise",
        servidorNome: "Carlos Mendes",
      },
      {
        _tag: "EventoTransferencia",
        id: "",
        em: em(20),
        origemId: "infra",
        origemNome: "Infraestrutura e Manutenção",
        destinoId: "floram",
        destinoNome: "FLORAM",
        tipo: "Dependência de outra secretaria",
        motivo:
          "A obra fica em área de preservação e depende de licença ambiental da FLORAM antes de qualquer intervenção.",
        servidorNome: "Carlos Mendes",
      },
    ],
  },
  {
    num: 13,
    horasAtras: 150,
    secretariaId: "floram",
    categoria: "Fiscalização ambiental",
    status: "Aguardando documentos",
    pedido: "Tem gente fazendo queimada num terreno baldio aqui do lado.",
    respostaIA: "Registrei a denúncia de queimada para a FLORAM.",
    resumo: "Denúncia de queimada recorrente em terreno baldio.",
    classificacao: "Fiscalização · queimada",
    solicitante: pessoa(
      "Paulo Henrique",
      "357.924.681-22",
      "(48) 99122-9988",
      "Rua Leonel Pereira",
      "210",
      "Cachoeira do Bom Jesus",
    ),
    extra: (em) => [
      {
        _tag: "EventoStatus",
        id: "",
        em: em(12),
        de: "Nova",
        para: "Em análise",
        servidorNome: "Juliana Costa",
      },
      {
        _tag: "TextoInterno",
        id: "",
        em: em(14),
        texto:
          "Pedir fotos ou vídeo da queimada e o horário em que costuma ocorrer.",
        acao: "Solicitar documentos",
        servidorNome: "Juliana Costa",
      },
      {
        _tag: "MensagemIA",
        id: "",
        em: em(14),
        texto:
          "Olá, Paulo! Para apurarmos a denúncia, envie fotos ou vídeo da queimada e informe o horário em que ela costuma acontecer.",
        acao: "Solicitar documentos",
      },
      {
        _tag: "EventoStatus",
        id: "",
        em: em(14),
        de: "Em análise",
        para: "Aguardando documentos",
        servidorNome: "Juliana Costa",
      },
    ],
  },
  {
    num: 14,
    horasAtras: 110,
    secretariaId: "floram",
    categoria: "Arborização",
    status: "Devolvida",
    pedido:
      "Quero autorização para cortar uma árvore que está rachando o muro.",
    respostaIA: "Vou registrar o pedido de autorização de corte para a FLORAM.",
    resumo: "Pedido de autorização de corte de árvore que danifica muro.",
    classificacao: "Arborização · autorização de corte",
    solicitante: pessoa(
      "Mariana Teixeira",
      "468.135.792-33",
      "(48) 99345-6677",
      "Rua Deputado Antônio Edu Vieira",
      "1500",
      "Pantanal",
    ),
    extra: (em) => [
      {
        _tag: "EventoStatus",
        id: "",
        em: em(10),
        de: "Nova",
        para: "Em análise",
        servidorNome: "Juliana Costa",
      },
      {
        _tag: "TextoInterno",
        id: "",
        em: em(11),
        texto: "Precisa de foto da árvore e do muro, e matrícula do imóvel.",
        acao: "Solicitar documentos",
        servidorNome: "Juliana Costa",
      },
      {
        _tag: "MensagemIA",
        id: "",
        em: em(11),
        texto:
          "Olá, Mariana! Para analisarmos a autorização, envie fotos da árvore e do muro e a matrícula do imóvel.",
        acao: "Solicitar documentos",
      },
      {
        _tag: "EventoStatus",
        id: "",
        em: em(11),
        de: "Em análise",
        para: "Aguardando documentos",
        servidorNome: "Juliana Costa",
      },
      {
        _tag: "MensagemSolicitante",
        id: "",
        em: em(70),
        texto: "Enviei as fotos e a matrícula.",
        anexos: [
          anexo(14, 1, "arvore-muro.jpg", "image/jpeg", em(70)),
          anexo(14, 2, "matricula-imovel.pdf", "application/pdf", em(70)),
        ],
      },
      {
        _tag: "EventoStatus",
        id: "",
        em: em(70),
        de: "Aguardando documentos",
        para: "Devolvida",
        servidorNome: "Sistema",
      },
    ],
  },
  {
    num: 15,
    horasAtras: 400,
    secretariaId: "floram",
    categoria: "Arborização",
    status: "Finalizada",
    pedido: "Gostaria de pedir o plantio de árvores na praça do bairro.",
    respostaIA: "Registrei a solicitação de plantio para a FLORAM.",
    resumo: "Pedido de plantio de árvores em praça pública.",
    classificacao: "Arborização · plantio",
    solicitante: pessoa(
      "Eduardo Ramos",
      "579.246.813-44",
      "(48) 99010-2030",
      "Praça Santos Dumont",
      "s/n",
      "Trindade",
    ),
    extra: (em) => [
      {
        _tag: "EventoStatus",
        id: "",
        em: em(20),
        de: "Nova",
        para: "Em análise",
        servidorNome: "Juliana Costa",
      },
      {
        _tag: "TextoInterno",
        id: "",
        em: em(200),
        texto: "Plantadas 6 mudas de ipê-amarelo na praça.",
        acao: "Finalizar",
        servidorNome: "Juliana Costa",
      },
      {
        _tag: "MensagemIA",
        id: "",
        em: em(200),
        texto:
          "Olá, Eduardo! Sua solicitação foi finalizada. Segue o texto de finalização do servidor responsável: Plantadas 6 mudas de ipê-amarelo na praça.",
        acao: "Finalizar",
      },
      {
        _tag: "EventoStatus",
        id: "",
        em: em(200),
        de: "Em análise",
        para: "Finalizada",
        servidorNome: "Juliana Costa",
      },
    ],
  },
];

function anexo(
  num: number,
  seq: number,
  nome: string,
  tipo: string,
  enviadoEm: string,
): Anexo {
  const id = `anx-${num}-${seq}`;
  return {
    id,
    nomeArquivo: nome,
    tipo,
    enviadoEm,
    origem: "solicitante",
    url: `/anexos/${id}`,
  };
}

/** Monta as demandas de exemplo com datas relativas a `agora` (ms). */
export const demandasExemplo = (agora: number): ReadonlyArray<Demanda> =>
  BASES.map((b) => {
    const criada = agora - b.horasAtras * 3_600_000;
    const em = (horasDepois: number) =>
      new Date(criada + horasDepois * 3_600_000).toISOString();
    const iniciais = (b.anexos ?? []).map((a, i) =>
      anexo(b.num, i + 1, a.nome, a.tipo, em(0)),
    );
    const conversa: ReadonlyArray<ItemLinhaDoTempo> = [
      {
        _tag: "MensagemSolicitante",
        id: "",
        em: em(0),
        texto: b.pedido,
        anexos: iniciais,
      },
      {
        _tag: "MensagemIA",
        id: "",
        em: em(0.01),
        texto: b.respostaIA,
        acao: null,
      },
    ];
    const linhaDoTempo = [...conversa, ...(b.extra?.(em) ?? [])].map(
      (item, i) => ({ ...item, id: `d${b.num}-i${i + 1}` }),
    );
    const anexosDaLinha = linhaDoTempo.flatMap((item) =>
      item._tag === "MensagemSolicitante" ? item.anexos : [],
    );
    return {
      id: `d${b.num}`,
      protocolo: `2025-${String(4800 + b.num).padStart(6, "0")}`,
      criadaEm: em(0),
      secretariaId: b.secretariaId,
      categoria: b.categoria,
      textoOriginal: b.pedido,
      resumoIA: b.resumo,
      classificacaoIA: b.classificacao,
      status: b.status,
      solicitante: b.solicitante,
      anexos: anexosDaLinha,
      linhaDoTempo,
    };
  });
