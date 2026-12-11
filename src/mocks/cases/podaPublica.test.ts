import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createMockOrchestrator } from "../index.ts";

const SESSION = "sessao-poda";
const REPORT =
  "Os galhos de uma árvore estão atrapalhando a passagem pela calçada da Rua das Flores, 50, Centro, Florianópolis.";
const PUBLIC_NO_RISK =
  "Está na calçada pública, sem contato com fios e sem risco de queda.";

/** Relato inicial já com endereço completo; devolve a sessão pronta para a triagem. */
const startReport = async () => {
  const orchestrator = createMockOrchestrator();
  const first = await orchestrator.processMessage(SESSION, REPORT);
  return { orchestrator, first };
};

describe("Caso poda de árvore em área pública", () => {
  it("abre protocolo para árvore em área pública", async () => {
    const { orchestrator, first } = await startReport();
    assert.deepEqual(
      first.demands.map((demand) => demand.serviceId),
      ["PODA_PUBLICA"],
    );
    assert.match(
      first.message,
      /A árvore está em área pública\? Existe risco de queda ou contato com a rede elétrica\?/,
    );
    await orchestrator.processMessage(SESSION, PUBLIC_NO_RISK);
    const done = await orchestrator.processMessage(
      SESSION,
      "CPF: CPF-DEMO-001. Fotos: FOTO-DEMO-01 e FOTO-DEMO-02.",
    );
    const [demand] = done.demands;
    assert.equal(demand?.status, "FORWARDED");
    assert.equal(demand?.protocol, "GOV-DEMO-0001");
    assert.equal(demand?.department, "FLORAM/DILIC");
    assert.deepEqual(demand?.collectedFields.photos, [
      "FOTO-DEMO-01",
      "FOTO-DEMO-02",
    ]);
  });

  it("não gera protocolo de poda pública para área privada", async () => {
    const { orchestrator } = await startReport();
    const response = await orchestrator.processMessage(
      SESSION,
      "A árvore fica no meu quintal.",
    );
    const [demand] = response.demands;
    assert.equal(demand?.collectedFields.publicArea, false);
    assert.equal(demand?.status, "HUMAN_REVIEW");
    assert.equal(demand?.protocol, null);
    assert.deepEqual(response.protocols, []);
    assert.match(response.message, /não abri protocolo de poda em área pública/);
  });

  it("aguarda as fotografias quando nenhuma foi enviada", async () => {
    const { orchestrator } = await startReport();
    await orchestrator.processMessage(SESSION, PUBLIC_NO_RISK);
    const response = await orchestrator.processMessage(
      SESSION,
      "CPF: CPF-DEMO-001.",
    );
    assert.equal(response.demands[0]?.status, "WAITING_INFORMATION");
    assert.deepEqual(response.demands[0]?.missingFields, ["photos"]);
    assert.match(response.message, /- Duas fotografias da árvore\./);
  });

  it("exige fotografias distintas", async () => {
    const { orchestrator } = await startReport();
    await orchestrator.processMessage(SESSION, PUBLIC_NO_RISK);
    const duplicated = await orchestrator.processMessage(
      SESSION,
      "CPF: CPF-DEMO-001. Fotos: FOTO-DEMO-01 e FOTO-DEMO-01.",
    );
    assert.equal(duplicated.demands[0]?.status, "WAITING_INFORMATION");
    assert.deepEqual(duplicated.demands[0]?.collectedFields.photos, [
      "FOTO-DEMO-01",
    ]);
    assert.match(duplicated.message, /diferente da já enviada/);

    const done = await orchestrator.processMessage(
      SESSION,
      "Segue outra: FOTO-DEMO-02.",
    );
    assert.equal(done.demands[0]?.status, "FORWARDED");
  });

  it("encaminha para triagem humana quando há risco de queda", async () => {
    const { orchestrator } = await startReport();
    const response = await orchestrator.processMessage(
      SESSION,
      "Está na calçada, mas tem risco de queda.",
    );
    const [demand] = response.demands;
    assert.equal(demand?.collectedFields.fallRisk, true);
    assert.equal(demand?.status, "HUMAN_REVIEW");
    assert.equal(demand?.protocol, null);
    assert.match(response.message, /triagem humana \(simulação\)/);
    assert.match(response.message, /Defesa Civil \(199\)/);
  });

  it("encaminha para triagem humana quando há contato com a rede elétrica", async () => {
    const { orchestrator } = await startReport();
    const response = await orchestrator.processMessage(
      SESSION,
      "Os galhos estão encostando nos fios.",
    );
    const [demand] = response.demands;
    assert.equal(demand?.collectedFields.powerLineContact, true);
    assert.equal(demand?.status, "HUMAN_REVIEW");
    assert.deepEqual(response.protocols, []);
  });

  it("interpreta respostas negativas como informação, não como ausência", async () => {
    const { orchestrator } = await startReport();
    const explicit = await orchestrator.processMessage(
      SESSION,
      "Não há risco de queda e os galhos não encostam nos fios.",
    );
    const [demand] = explicit.demands;
    assert.equal(demand?.collectedFields.fallRisk, false);
    assert.equal(demand?.collectedFields.powerLineContact, false);
    assert.equal(demand?.status, "WAITING_INFORMATION");
    assert.ok(!demand?.missingFields.includes("fallRisk"));
    assert.ok(!demand?.missingFields.includes("powerLineContact"));
    // Só a pergunta ainda sem resposta é repetida.
    assert.ok(explicit.message.endsWith("A árvore está em área pública?"));
    assert.doesNotMatch(explicit.message, /Existe risco/);
  });

  it("não trata 'sem risco de queda' como risco e aceita um 'não' isolado", async () => {
    const { orchestrator } = await startReport();
    // Duas perguntas pendentes: um "não" isolado é ambíguo e não é gravado.
    const ambiguous = await orchestrator.processMessage(SESSION, "Não.");
    assert.equal(ambiguous.demands[0]?.collectedFields.publicArea, undefined);
    assert.match(ambiguous.message, /a qual pergunta sua resposta se refere/);

    const area = await orchestrator.processMessage(
      SESSION,
      "Está na calçada pública.",
    );
    assert.equal(
      area.message,
      "Entendido! Existe risco de queda ou contato com a rede elétrica?",
    );
    const answer = await orchestrator.processMessage(SESSION, "Não.");
    const [demand] = answer.demands;
    assert.equal(demand?.collectedFields.fallRisk, false);
    assert.equal(demand?.collectedFields.powerLineContact, false);
    assert.equal(demand?.status, "WAITING_INFORMATION");

    const other = createMockOrchestrator();
    await other.processMessage(SESSION, REPORT);
    const noRisk = await other.processMessage(SESSION, PUBLIC_NO_RISK);
    assert.equal(noRisk.demands[0]?.collectedFields.fallRisk, false);
    assert.equal(noRisk.demands[0]?.status, "WAITING_INFORMATION");
  });
});
