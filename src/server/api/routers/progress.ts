import { and, asc, count, desc, eq, gte, inArray, lt, max } from "drizzle-orm";
import { z } from "zod";

import { MAX_COMPARED_EXERCISES, summarizeSession } from "@/lib/metrics";
import { countMuscleSets } from "@/lib/muscleVolume";
import { authenticatedProcedure, createTRPCRouter } from "@/server/api/trpc";
import { exercise, set, workout, workoutExercise } from "@/server/db/schema";

export const progressRouter = createTRPCRouter({
  /** Exercises the user has logged, most recently trained first */
  loggedExercises: authenticatedProcedure.query(({ ctx }) =>
    ctx.db
      .select({
        id: exercise.id,
        name: exercise.name,
        slug: exercise.slug,
        muscleGroup: exercise.muscleGroup,
        isBodyweight: exercise.isBodyweight,
        oneRepPerSet: exercise.oneRepPerSet,
        sessions: count(workoutExercise.id),
        lastTrainedAt: max(workout.startedAt),
      })
      .from(workoutExercise)
      .innerJoin(workout, eq(workout.id, workoutExercise.workoutId))
      .innerJoin(exercise, eq(exercise.id, workoutExercise.exerciseId))
      .where(eq(workout.userId, ctx.user.id))
      .groupBy(exercise.id)
      .orderBy(desc(max(workout.startedAt))),
  ),

  /** Per-workout metrics for each exercise, oldest first */
  sessions: authenticatedProcedure
    .input(
      z.object({
        exerciseIds: z.array(z.uuid()).min(1).max(MAX_COMPARED_EXERCISES),
        from: z.date().nullable(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const rows = await ctx.db
        .select({
          workoutId: workout.id,
          startedAt: workout.startedAt,
          exerciseId: workoutExercise.exerciseId,
          weightKg: set.weightKg,
          reps: set.reps,
          durationSeconds: set.durationSeconds,
          distanceKm: set.distanceKm,
        })
        .from(set)
        .innerJoin(
          workoutExercise,
          eq(workoutExercise.id, set.workoutExerciseId),
        )
        .innerJoin(workout, eq(workout.id, workoutExercise.workoutId))
        .where(
          and(
            eq(workout.userId, ctx.user.id),
            inArray(workoutExercise.exerciseId, input.exerciseIds),
            input.from ? gte(workout.startedAt, input.from) : undefined,
          ),
        )
        .orderBy(asc(workout.startedAt));

      // Same exercise twice in one workout counts as one session
      const grouped = new Map<
        string,
        Map<
          string,
          { date: Date; sets: Parameters<typeof summarizeSession>[2] }
        >
      >(input.exerciseIds.map((id) => [id, new Map()]));

      for (const row of rows) {
        const sessions = grouped.get(row.exerciseId)!;
        const session = sessions.get(row.workoutId) ?? {
          date: row.startedAt,
          sets: [],
        };
        session.sets.push(row);
        sessions.set(row.workoutId, session);
      }

      return Object.fromEntries(
        [...grouped].map(([exerciseId, sessions]) => [
          exerciseId,
          [...sessions].map(([workoutId, { date, sets }]) =>
            summarizeSession(workoutId, date, sets),
          ),
        ]),
      );
    }),

  /** Sets per muscle group in `[from, to)`, helpers counted as half a set */
  muscleVolume: authenticatedProcedure
    .input(z.object({ from: z.date(), to: z.date() }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.db
        .select({
          workoutId: workout.id,
          muscleGroup: exercise.muscleGroup,
          secondaryMuscles: exercise.secondaryMuscles,
          sets: count(set.id),
        })
        .from(set)
        .innerJoin(
          workoutExercise,
          eq(workoutExercise.id, set.workoutExerciseId),
        )
        .innerJoin(workout, eq(workout.id, workoutExercise.workoutId))
        .innerJoin(exercise, eq(exercise.id, workoutExercise.exerciseId))
        .where(
          and(
            eq(workout.userId, ctx.user.id),
            gte(workout.startedAt, input.from),
            lt(workout.startedAt, input.to),
          ),
        )
        .groupBy(workout.id, workoutExercise.id, exercise.id);

      return {
        sets: countMuscleSets(rows),
        workouts: new Set(rows.map((r) => r.workoutId)).size,
      };
    }),
});
