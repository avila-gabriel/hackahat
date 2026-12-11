import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createMockOrchestrator } from "../index.ts";
import { tapaBuraco } from "./tapaBuraco.ts";

describe("Caso tapa-buraco", () => {
  it("identifica a solicitação, inclusive com variações de texto", async () => {
    const messages = [
      "Tem um buraco enorme na minha rua.",
      "O asfalto está todo danificado aqui.",
      "Minha rua está esburacada!",
      "Preciso de um tapa-buraco.",
      "As lajotas estão soltas na frente de casa.",
      "PAVIMENTAÇÃO DANIFICADA",
    ];
    for (const message of messages) {
      const response = await createMockOrchestrator().processMessage(
        "sessao-tapa",
        message,
      );
      assert.deepEqual(
        response.demands.map((demand) => demand.serviceId),
        ["TAPA_BURACO"],
        message,
      );
    }
  });

  it("exige nome, endereço completo e descrição; fotografia é opcional", async () => {
    const orchestrator = createMockOrchestrator();
    const first = await orchestrator.processMessage(
      "sessao-tapa",
      "Tem um buraco enorme na minha rua.",
    );
    const [demand] = first.demands;
    assert.equal(demand?.status, "WAITING_INFORMATION");
    assert.equal(demand?.protocol, null);
    assert.equal(
      demand?.collectedFields.description,
      "Tem um buraco enorme na minha rua.",
    );
    assert.deepEqual(demand?.missingFields, [
      "address",
      "name",
      "addressReference",
    ]);

    // Endereço sem número ainda não é "endereço completo".
    const second = await orchestrator.processMessage(
      "sessao-tapa",
      "Rua das Flores, Centro, Florianópolis.",
    );
    assert.deepEqual(second.demands[0]?.missingFields, [
      "name",
      "addressReference",
    ]);
    assert.ok(!second.demands[0]?.missingFields.includes("photos"));
  });

  it("gera o protocolo quando os campos obrigatórios estão completos", async () => {
    const response = await createMockOrchestrator().processMessage(
      "sessao-tapa",
      "Tem um buraco enorme na Rua das Flores, 120, Centro, Florianópolis. Meu nome é Cidadão Teste.",
    );
    const [demand] = response.demands;
    assert.equal(demand?.status, "FORWARDED");
    assert.equal(demand?.protocol, "GOV-DEMO-0001");
    assert.equal(demand?.department, tapaBuraco.department);
    assert.equal(demand?.sourceUrl, tapaBuraco.sourceUrl);
    assert.equal(demand?.collectedFields.addressReference, "nº 120");
    assert.deepEqual(response.missingFields, []);
    assert.deepEqual(
      response.protocols.map((record) => record.protocol),
      ["GOV-DEMO-0001"],
    );
    assert.match(
      response.message,
      /Protocolo GOV-DEMO-0001\nServiço: Tapa-buraco\.\nResponsável: Secretaria Municipal de Infraestrutura e Manutenção da Cidade\.\nStatus: Encaminhado \(simulação\)\./,
    );
    assert.match(response.message, /não corresponde a um registro oficial/);
  });
});
