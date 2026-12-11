/**
 * Liga a interface de chat ao mecanismo mockado do GovOne (sem LLM).
 * Toda mensagem do cidadão passa por processMessage; o mock guarda o
 * contexto por sessão e o botão de reiniciar gera uma nova sessão.
 */
import { processMessage } from "../src/mocks/index.ts";
import { mountGovOneChat } from "./govoneChat.ts";

const root = document.getElementById("app");
if (root === null) throw new Error("Elemento #app ausente.");

mountGovOneChat(root, {
  sendMessage: (sessionId, message) => processMessage(sessionId, message),
});
