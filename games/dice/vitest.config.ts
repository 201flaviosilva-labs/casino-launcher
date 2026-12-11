import { defineConfig } from "vitest/config";

// Config própria para testes: as regras são puras e não precisam do plugin de federation.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});