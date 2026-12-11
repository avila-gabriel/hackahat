/**
 * Protocolos simulados e determinísticos: GOV-DEMO-0001, GOV-DEMO-0002...
 * A sequência é por sessão, derivada dos protocolos já existentes no estado,
 * para que a demonstração sempre comece em GOV-DEMO-0001.
 */
export const PROTOCOL_PREFIX = "GOV-DEMO-";

export const formatProtocol = (sequence: number): string =>
  `${PROTOCOL_PREFIX}${String(sequence).padStart(4, "0")}`;

const sequenceOf = (protocol: string): number => {
  const digits = /^GOV-DEMO-(\d+)$/.exec(protocol)?.[1];
  return digits === undefined ? 0 : Number(digits);
};

/** Próximo protocolo livre, sem colidir com os já gerados (inclusive pelo LLM). */
export const nextProtocol = (existing: ReadonlyArray<string>): string =>
  formatProtocol(Math.max(existing.length, ...existing.map(sequenceOf)) + 1);
