// Gerador de mensagem da IA (spec: "Interface do gerador de mensagem da IA").
// A implementação mock monta o texto a partir de modelos por ação; a outra equipe troca pela IA real.
import { Context, Effect, Layer } from "effect";
import {
  type AcaoComMensagem,
  type Demanda,
  FalhaGeracaoMensagem,
} from "../domain/modelo.ts";

export class GeradorMensagem extends Context.Service<
  GeradorMensagem,
  {
    gerar(
      acao: AcaoComMensagem,
      textoServidor: string,
      demanda: Demanda,
    ): Effect.Effect<string, FalhaGeracaoMensagem>;
  }
>()("tela-servidor/server/GeradorMensagem") {}

/** Palavra que, presente no texto do servidor, força a falha do mock (para demonstrar "Tentar novamente"). */
export const GATILHO_FALHA = "#falha";

const primeiroNome = (demanda: Demanda) =>
  demanda.solicitante.nome.split(" ")[0] ?? demanda.solicitante.nome;

export const modeloMensagem = (
  acao: AcaoComMensagem,
  texto: string,
  demanda: Demanda,
): string => {
  const nome = primeiroNome(demanda);
  const limpo = texto.trim();
  switch (acao) {
    case "Solicitar documentos":
      return `Olá, ${nome}! Para darmos andamento à sua solicitação ${demanda.protocolo}, precisamos que você envie: ${limpo} Você pode responder por aqui mesmo, anexando os arquivos.`;
    case "Finalizar":
      return `Olá, ${nome}! Sua solicitação ${demanda.protocolo} foi finalizada. Segue o texto de finalização do servidor responsável: ${limpo}`;
    case "Reprovar":
      return `Olá, ${nome}. Infelizmente sua solicitação ${demanda.protocolo} foi reprovada. Motivo informado pelo servidor responsável: ${limpo} Se tiver dúvidas, é só responder por aqui.`;
  }
};

/** Mock com atraso simulado. Falha quando o texto contém `#falha` ou quando `IA_FALHA=1`. */
export const layerMock = (opcoes?: {
  readonly atrasoMs?: number;
  readonly sempreFalhar?: boolean;
}) =>
  Layer.succeed(
    GeradorMensagem,
    GeradorMensagem.of({
      gerar: (acao, texto, demanda) =>
        Effect.gen(function* () {
          yield* Effect.sleep(opcoes?.atrasoMs ?? 1200);
          if (opcoes?.sempreFalhar === true || texto.includes(GATILHO_FALHA)) {
            return yield* new FalhaGeracaoMensagem({
              detalhe: "A IA não conseguiu gerar a mensagem.",
            });
          }
          return modeloMensagem(acao, texto, demanda);
        }),
    }),
  );
