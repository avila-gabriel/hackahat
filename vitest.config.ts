import { defineConfig } from "vitest/config";

// Só os testes do projeto; references/ guarda código de dependências para consulta.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
  },
});
