import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["worker/test/**/*.test.ts"],
    coverage: { include: ["worker/*.ts"], reporter: ["text"], thresholds: { 100: true } },
  },
});
