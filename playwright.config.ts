import { defineConfig, devices } from "@playwright/test";

import {
  BASE_URL,
  BETTER_AUTH_SECRET,
  DATABASE_URL,
  E2E_PORT,
  STORAGE_STATE,
} from "./e2e/env";

const isCI = !!process.env.CI;

/**
 * End-to-end tests against a production build (`next build` + `next start`),
 * because the service worker and its offline caching only exist there.
 * Needs a migrated and seeded Postgres at DATABASE_URL; see e2e/README.md.
 */
export default defineConfig({
  testDir: "./e2e",
  // Specs share one signed-in user and assert on its rows, so run serially
  fullyParallel: false,
  workers: 1,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: isCI
    ? [["github"], ["html", { open: "never" }], ["list"]]
    : [["list"], ["html", { open: "never" }]],
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL: BASE_URL,
    storageState: STORAGE_STATE,
    // The app negotiates its language; pin English so selectors are stable
    locale: "en-US",
    timezoneId: "Europe/Warsaw",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      // A phone, the device Magni is built for
      name: "mobile-chromium",
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    // E2E_SKIP_BUILD=1 reuses an existing .next build
    command: process.env.E2E_SKIP_BUILD
      ? `bun run start -p ${E2E_PORT}`
      : `bun run build && bun run start -p ${E2E_PORT}`,
    url: `${BASE_URL}/login`,
    reuseExistingServer: !isCI,
    timeout: 300_000,
    stdout: "pipe",
    env: {
      DATABASE_URL,
      BETTER_AUTH_SECRET,
      BETTER_AUTH_URL: BASE_URL,
      // Never called: the session is minted in global setup
      GOOGLE_CLIENT_ID: "e2e-placeholder",
      GOOGLE_CLIENT_SECRET: "e2e-placeholder",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
