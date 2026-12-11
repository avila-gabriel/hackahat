import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createMockOrchestrator } from "../index.ts";

describe("Caso manutenção da rede de drenagem", () => {
  it("identifica bueiro entupido e variações", async () => {
    const messages = [
      "O bueiro da minha rua está entupido.",
      "A boca de lobo entupiu de novo.",
      "Tem água acumulada na esquina.",
      "Sempre que chove a rua alaga.",
    ];
    for (const message of messages) {
      const response = await createMockOrchestrator().processMessage(
        "sessao-drenagem",
        message,
      );
      assert.deepEqual(
        response.demands.map((demand) => demand.serviceId),
        ["DRENAGEM"],
        message,
      );
    }
  });

  it("trata o alagamento como complemento da mesma demanda", async () => {
    const orchestrator = createMockOrchestrator();
    await orchestrator.processMessage(
      "sessao-drenagem",
      "O bueiro está entupido.",
    );
    const second = await orchestrator.processMessage(
      "sessao-drenagem",
      "Quando chove, a rua fica alagada.",
    );
    assert.equal(second.demands.length, 1);
    assert.equal(
      second.demands[0]?.collectedFields.description,
      "O bueiro está entupido. Quando chove, a rua fica alagada.",
    );

    const done = await orchestrator.processMessage(
      "sessao-drenagem",
      "Rua das Flores, Centro. Meu nome é Cidadão Teste.",
    );
    assert.equal(done.demands[0]?.protocol, "GOV-DEMO-0001");

    // Novo relato de alagamento após o protocolo não duplica a demanda.
    const again = await orchestrator.processMessage(
      "sessao-drenagem",
      "A rua continua alagada.",
    );
    assert.equal(again.demands.length, 1);
    assert.equal(again.protocols.length, 1);
    assert.match(again.message, /já estava registrada e não será duplicada/);
  });

  it("valida os campos obrigatórios (número/referência é opcional)", async () => {
    const orchestrator = createMockOrchestrator();
    const first = await orchestrator.processMessage(
      "sessao-drenagem",
      "O bueiro está entupido na Rua das Flores, Centro.",
    );
    assert.equal(first.demands[0]?.status, "WAITING_INFORMATION");
    assert.deepEqual(first.demands[0]?.missingFields, ["name"]);

    const second = await orchestrator.processMessage(
      "sessao-drenagem",
      "Meu nome é Cidadão Teste.",
    );
    assert.equal(second.demands[0]?.status, "FORWARDED");
    assert.equal(second.demands[0]?.collectedFields.address, "Rua das Flores, Centro");
    assert.equal(second.demands[0]?.collectedFields.addressReference, undefined);
  });
});
