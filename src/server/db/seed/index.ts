import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";

import * as schema from "@/server/db/schema";
import { exercise } from "@/server/db/schema";

import {
  FREE_EXERCISE_DB_IMAGE_URL,
  MUSCLEWIKI_EXERCISE_URL,
  seedExercises,
} from "./exercises";
import { secondaryMuscles } from "./secondaryMuscles";

/**
 * Upserts the built-in exercise library by slug. Safe to run on every deploy;
 * ids stay the same so logged sets keep pointing at the right exercise.
 */
export async function seed(db: PgDatabase<PgQueryResultHKT, typeof schema>) {
  const rows = seedExercises.map(({ image, ...rest }) => {
    const { name, muscleGroup, equipment, cue, isBodyweight, oneRepPerSet } =
      rest;

    const slug = "slug" in rest ? rest.slug : rest.musclewiki;

    return {
      name,
      muscleGroup,
      equipment,
      cue,
      slug,
      secondaryMuscles: secondaryMuscles[slug] ?? [],
      musclewikiUrl: rest.musclewiki
        ? MUSCLEWIKI_EXERCISE_URL + rest.musclewiki
        : null,
      imageUrl: `${FREE_EXERCISE_DB_IMAGE_URL}${image}/0.jpg`,
      isBodyweight: isBodyweight ?? false,
      oneRepPerSet: oneRepPerSet ?? false,
      userId: null,
    };
  });

  await db
    .insert(exercise)
    .values(rows)
    .onConflictDoUpdate({
      target: exercise.slug,
      targetWhere: sql`${exercise.userId} is null`,
      set: {
        name: sql`excluded.name`,
        muscleGroup: sql`excluded.muscle_group`,
        secondaryMuscles: sql`excluded.secondary_muscles`,
        equipment: sql`excluded.equipment`,
        isBodyweight: sql`excluded.is_bodyweight`,
        oneRepPerSet: sql`excluded.one_rep_per_set`,
        musclewikiUrl: sql`excluded.musclewiki_url`,
        imageUrl: sql`excluded.image_url`,
        cue: sql`excluded.cue`,
      },
    });

  return rows.length;
}
