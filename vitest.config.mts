import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    // The persistent module cache, on by default in Vitest 5, sometimes serves a stale copy of
    // Vitest itself, and every test file then fails with "reading 'config'". Off, runs are reliable.
    fsModuleCache: false,
  },
});
