import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const INTEGRATION = "src/**/*.integration.test.ts";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["src/**/*.test.ts"],
          exclude: [INTEGRATION],
        },
      },
      {
        // Runs the tRPC routers against a real Postgres; every suite skips
        // when DATABASE_URL is unset, so `bun run test` stays offline
        extends: true,
        test: {
          name: "integration",
          include: [INTEGRATION],
          // Only DATABASE_URL matters here, not the auth provider secrets
          env: { SKIP_ENV_VALIDATION: "1" },
          testTimeout: 30_000,
          hookTimeout: 30_000,
        },
      },
    ],
  },
});
