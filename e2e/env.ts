/**
 * One place for the values the e2e server, the global setup and the specs
 * must agree on. Every default is a throwaway local value, never a real
 * credential; CI and local runs can override each one from the environment.
 */
export const E2E_PORT = Number(process.env.E2E_PORT ?? 4317);

export const BASE_URL = `http://localhost:${E2E_PORT}`;

export const DATABASE_URL =
  process.env.DATABASE_URL ??
  "postgres://postgres:postgres@localhost:5432/magni";

/** Signs the session cookie; must match what `next start` runs with */
export const BETTER_AUTH_SECRET =
  process.env.BETTER_AUTH_SECRET ??
  "e2e-only-secret-0123456789abcdefghijklmnopqrstuvwxyz";

/** The signed-in user every authenticated spec runs as */
export const TEST_USER = {
  id: "e2e-user",
  name: "E2E Lifter",
  email: "e2e-lifter@example.test",
} as const;

/** Owns the public workout behind the seeded share link */
export const SHARE_OWNER = {
  id: "e2e-share-owner",
  name: "E2E Sharer",
  email: "e2e-sharer@example.test",
} as const;

/** Fixed so Lighthouse CI and the share spec can hit `/s/<id>` directly */
export const SEEDED_SHARE_ID = "00000000-0000-4000-8000-00000000e2e5";

export const STORAGE_STATE = "e2e/.auth/user.json";
