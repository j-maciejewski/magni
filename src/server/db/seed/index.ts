import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

import * as schema from "@/server/db/schema";
import { exercise } from "@/server/db/schema";

import { MUSCLEWIKI_EXERCISE_URL, seedExercises } from "./exercises";

/**
 * Upserts the built-in exercise library by slug. Safe to run on every deploy;
 * ids stay the same so logged sets keep pointing at the right exercise.
 */
export async function seed(db: PgDatabase<PgQueryResultHKT, typeof schema>) {
  const rows = seedExercises.map(({ musclewiki, ...rest }) => ({
    ...rest,
    slug: musclewiki,
    musclewikiUrl: MUSCLEWIKI_EXERCISE_URL + musclewiki,
    isBodyweight: rest.isBodyweight ?? false,
    userId: null,
  }));

  await db
    .insert(exercise)
    .values(rows)
    .onConflictDoUpdate({
      target: exercise.slug,
      targetWhere: sql`${exercise.userId} is null`,
      set: {
        name: sql`excluded.name`,
        muscleGroup: sql`excluded.muscle_group`,
        equipment: sql`excluded.equipment`,
        isBodyweight: sql`excluded.is_bodyweight`,
        musclewikiUrl: sql`excluded.musclewiki_url`,
        cue: sql`excluded.cue`,
      },
    });

  return rows.length;
}
