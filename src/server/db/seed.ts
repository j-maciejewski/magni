import { sql } from "drizzle-orm";

import { db } from "@/server/db";
import { exercise } from "@/server/db/schema";
import {
  MUSCLEWIKI_EXERCISE_URL,
  seedExercises,
} from "@/server/db/seed/exercises";

/**
 * Upserts the built-in exercise library by slug. Safe to run on every deploy;
 * ids stay the same so logged sets keep pointing at the right exercise.
 */
async function seed() {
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

  console.log(`Seeded ${rows.length} exercises`);
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
