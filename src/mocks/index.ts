/**
 * Fallback mockado do GovOne: ponto de entrada para o backend.
 *
 * - `processMessage`: API com Promise e armazenamento em memória do módulo.
 * - `createMockOrchestrator`: instância isolada (sessões próprias).
 * - `MockOrchestrator.layer`: serviço Effect para quem compõe com Layer.
 */
import { Effect } from "effect";
import { makeMockOrchestrator } from "./mockOrchestrator.ts";
import type { ConversationState, OrchestratorResponse } from "./types.ts";

export type { MockOrchestratorApi, TurnResult } from "./mockOrchestrator.ts";
export {
  createConversationState,
  MockOrchestrator,
  makeMockOrchestrator,
  OrchestratorInputError,
  runTurn,
} from "./mockOrchestrator.ts";
export { serviceCatalog } from "./serviceCatalog.ts";
export * from "./types.ts";

export interface PromiseOrchestrator {
  readonly processMessage: (
    sessionId: string,
    message: string,
    context?: ConversationState,
  ) => Promise<OrchestratorResponse>;
  readonly getSession: (
    sessionId: string,
  ) => Promise<ConversationState | undefined>;
  readonly resetSession: (sessionId: string) => Promise<void>;
}

/** Cria um orquestrador com armazenamento em memória próprio. */
export const createMockOrchestrator = (): PromiseOrchestrator => {
  const orchestrator = Effect.runSync(makeMockOrchestrator);
  return {
    processMessage: (sessionId, message, context) =>
      Effect.runPromise(
        orchestrator.processMessage(sessionId, message, context),
      ),
    getSession: (sessionId) =>
      Effect.runPromise(orchestrator.getSession(sessionId)),
    resetSession: (sessionId) =>
      Effect.runPromise(orchestrator.resetSession(sessionId)),
  };
};

const defaultOrchestrator = createMockOrchestrator();

/**
 * Processa a mensagem do cidadão sem LLM. `context` permite continuar uma
 * conversa iniciada pelo LLM (estado já validado pelo backend).
 * Rejeita com `OrchestratorInputError` para entradas inválidas.
 */
export const processMessage = (
  sessionId: string,
  message: string,
  context?: ConversationState,
): Promise<OrchestratorResponse> =>
  defaultOrchestrator.processMessage(sessionId, message, context);

export const getSession = (
  sessionId: string,
): Promise<ConversationState | undefined> =>
  defaultOrchestrator.getSession(sessionId);

export const resetSession = (sessionId: string): Promise<void> =>
  defaultOrchestrator.resetSession(sessionId);
