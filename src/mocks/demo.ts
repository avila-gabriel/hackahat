/**
 * Conversa obrigatória da demonstração, executada pelo fallback mockado
 * (sem LLM e sem chamadas externas). Dados 100% sintéticos.
 *
 * Execução: npm run demo:mock
 */
import { processMessage } from "./index.ts";

const sessionId = "demo-govone";

const conversation = [
  "Olá! Minha rua está cheia de buracos, o bueiro está entupido e os galhos de uma árvore estão atrapalhando a passagem pela calçada. Quando chove, a rua fica alagada.",
  "Rua João Pio Duarte Silva, Córrego Grande, Florianópolis.",
  "Está na calçada pública, sem contato com fios e sem risco de queda.",
  "Nome: Cidadão Teste. Ponto de referência: próximo ao número 1000. CPF: CPF-DEMO-001. Fotos: FOTO-DEMO-01 e FOTO-DEMO-02.",
];

console.log("GovOne — demonstração do fallback mockado (sem LLM)\n");

let last: Awaited<ReturnType<typeof processMessage>> | undefined;
for (const [index, message] of conversation.entries()) {
  last = await processMessage(sessionId, message);
  console.log(`[${index + 1}] Cidadão: ${message}\n`);
  console.log(`[${index + 1}] GovOne: ${last.message}\n`);
}

console.log("Dados estruturados ao final (resumo):");
for (const demand of last?.demands ?? []) {
  console.log(
    `- ${demand.id} | ${demand.serviceId} | ${demand.status} | ${demand.protocol ?? "sem protocolo"} | pendências: ${demand.missingFields.join(", ") || "nenhuma"}`,
  );
}
