/**
 * Liga a interface de chat ao mecanismo mockado do GovOne (sem LLM).
 * Toda mensagem do cidadão passa por processMessage; o mock guarda o
 * contexto por sessão e o botão de reiniciar gera uma nova sessão.
 */
import { processMessage } from "../src/mocks/index.ts";
import { mountGovOneChat } from "./govoneChat.ts";

const root = document.getElementById("app");
if (root === null) throw new Error("Elemento #app ausente.");

/** Atraso simulado antes de cada resposta, para o chat não responder na hora. */
const RESPONSE_DELAY_MS = 1500;

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

mountGovOneChat(root, {
  sendMessage: async (sessionId, message) => {
    await wait(RESPONSE_DELAY_MS);
    return processMessage(sessionId, message);
  },
});
