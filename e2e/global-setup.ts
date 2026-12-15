import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { SESSION_COOKIE, signSessionToken } from "./auth";
import { createSession, resetTestUser, seedSharedWorkout, sql } from "./db";
import { BETTER_AUTH_SECRET, STORAGE_STATE, TEST_USER } from "./env";

/**
 * Google OAuth can't run in CI, so this skips it: it writes the user and
 * session rows a real sign-in would create, then hands Playwright a correctly
 * signed session cookie as storage state. The server validates it exactly as
 * it would a real one (signature, then the session row in Postgres).
 */
export default async function globalSetup() {
  await resetTestUser();
  await seedSharedWorkout();
  const { token, expiresAt } = await createSession(TEST_USER.id);
  await sql.end();

  const state = {
    cookies: [
      {
        name: SESSION_COOKIE,
        value: signSessionToken(token, BETTER_AUTH_SECRET),
        domain: "localhost",
        path: "/",
        expires: Math.floor(expiresAt.getTime() / 1000),
        httpOnly: true,
        secure: false,
        sameSite: "Lax" as const,
      },
    ],
    origins: [],
  };

  await mkdir(dirname(STORAGE_STATE), { recursive: true });
  await writeFile(STORAGE_STATE, JSON.stringify(state, null, 2));
}
