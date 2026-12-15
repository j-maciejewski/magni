import { randomBytes, randomUUID } from "node:crypto";
import postgres from "postgres";

import { DATABASE_URL, SEEDED_SHARE_ID, SHARE_OWNER, TEST_USER } from "./env";

/**
 * Plain SQL on purpose: the fixtures talk to the database the way an outside
 * observer would, so a bug in the app's own data layer can't hide itself.
 */
export const sql = postgres(DATABASE_URL, {
  max: 2,
  idle_timeout: 5,
  onnotice: () => {},
});

type Person = { id: string; name: string; email: string };

async function upsertUser({ id, name, email }: Person) {
  await sql`
    insert into "user" (id, name, email, email_verified)
    values (${id}, ${name}, ${email}, true)
    on conflict (id) do update set name = excluded.name, email = excluded.email
  `;
}

/**
 * The row better-auth would have written after a Google sign-in. Returns the
 * raw token; the cookie carries it signed (see `signSessionToken`).
 */
export async function createSession(userId: string) {
  const token = randomBytes(24).toString("base64url");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24);

  await sql`
    insert into session (id, token, user_id, expires_at, updated_at, user_agent)
    values (${randomUUID()}, ${token}, ${userId}, ${expiresAt}, now(), 'playwright')
  `;

  return { token, expiresAt };
}

/** Workouts and routines go; the user and their session stay signed in */
export async function clearHistory(userId: string) {
  await sql`delete from workout where user_id = ${userId}`;
  await sql`delete from routine where user_id = ${userId}`;
}

/** A clean test user with no sessions, before global setup signs them in */
export async function resetTestUser() {
  await upsertUser(TEST_USER);
  await clearHistory(TEST_USER.id);
  await sql`delete from session where user_id = ${TEST_USER.id}`;
}

export async function getExerciseId(slug: string) {
  const [row] = await sql<{ id: string }[]>`
    select id from exercise where slug = ${slug} and user_id is null
  `;
  if (!row) {
    throw new Error(`Exercise "${slug}" missing; run \`bun run db:seed\``);
  }
  return row.id;
}

/**
 * A finished, publicly shared workout at a fixed share id, so the share page
 * (and Lighthouse CI) has something real to render without signing in.
 * Idempotent: safe to run before every test run.
 */
export async function seedSharedWorkout() {
  await upsertUser(SHARE_OWNER);
  await sql`delete from workout where user_id = ${SHARE_OWNER.id}`;

  const benchId = await getExerciseId("barbell-bench-press");
  const squatId = await getExerciseId("barbell-squat");
  const workoutId = randomUUID();
  const startedAt = new Date("2026-01-12T17:30:00Z");
  const finishedAt = new Date("2026-01-12T18:25:00Z");

  await sql.begin(async (tx) => {
    await tx`
      insert into workout (id, user_id, started_at, finished_at, share_id)
      values (${workoutId}, ${SHARE_OWNER.id}, ${startedAt}, ${finishedAt}, ${SEEDED_SHARE_ID})
    `;

    const exercises: [string, [number, number][]][] = [
      [
        squatId,
        [
          [100, 5],
          [100, 5],
          [100, 5],
        ],
      ],
      [
        benchId,
        [
          [80, 8],
          [80, 8],
          [77.5, 7],
        ],
      ],
    ];

    for (const [position, [exerciseId, sets]] of exercises.entries()) {
      const workoutExerciseId = randomUUID();
      await tx`
        insert into workout_exercise (id, workout_id, exercise_id, position)
        values (${workoutExerciseId}, ${workoutId}, ${exerciseId}, ${position})
      `;
      for (const [setPosition, [weightKg, reps]] of sets.entries()) {
        await tx`
          insert into set (id, workout_exercise_id, position, weight_kg, reps)
          values (${randomUUID()}, ${workoutExerciseId}, ${setPosition}, ${weightKg}, ${reps})
        `;
      }
    }
  });
}

/** What the server actually stored for a user, for "synced exactly once" */
export async function getWorkouts(userId: string) {
  return sql<{ id: string; setCount: number }[]>`
    select w.id, count(s.id)::int as "setCount"
    from workout w
    left join workout_exercise we on we.workout_id = w.id
    left join set s on s.workout_exercise_id = we.id
    where w.user_id = ${userId}
    group by w.id
  `;
}
