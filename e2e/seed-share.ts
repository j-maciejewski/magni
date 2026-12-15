/**
 * Seeds the public share used by Lighthouse CI (`/s/<SEEDED_SHARE_ID>`).
 * Playwright's global setup does the same before every e2e run.
 *
 *   DATABASE_URL=... bun e2e/seed-share.ts
 */
import { seedSharedWorkout, sql } from "./db";
import { SEEDED_SHARE_ID } from "./env";

await seedSharedWorkout();
await sql.end();
console.log(`Seeded shared workout at /s/${SEEDED_SHARE_ID}`);
