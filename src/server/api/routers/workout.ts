import { TRPCError } from "@trpc/server";
import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  isNull,
  lt,
  max,
  ne,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { z } from "zod";

import { type ErrorCode, isCardio, workoutSaveSchema } from "@/constants";
import { findRecords, type PersonalRecord } from "@/lib/metrics";
import { authenticatedProcedure, createTRPCRouter } from "@/server/api/trpc";
import type { db } from "@/server/db";
import { exercise, set, workout, workoutExercise } from "@/server/db/schema";

const PAGE_SIZE = 20;

type LoggedSet = Pick<
  typeof set.$inferSelect,
  "weightKg" | "reps" | "durationSeconds" | "distanceKm"
>;

type ExerciseRecord = PersonalRecord & { exerciseId: string };

/**
 * Sets that beat every workout of the same exercise that started before
 * `startedAt`. One grouped query; pass strength exercises only.
 */
async function findWorkoutRecords(
  database: Pick<typeof db, "select">,
  userId: string,
  startedAt: Date,
  exercises: {
    exerciseId: string;
    isBodyweight: boolean;
    sets: { id: string; weightKg: number; reps: number }[];
  }[],
): Promise<ExerciseRecord[]> {
  // The same exercise can appear twice in one workout
  const grouped = new Map<string, (typeof exercises)[number]>();
  for (const e of exercises) {
    const current = grouped.get(e.exerciseId);
    grouped.set(
      e.exerciseId,
      current ? { ...current, sets: [...current.sets, ...e.sets] } : e,
    );
  }

  if (grouped.size === 0) return [];

  const previous = await database
    .select({
      exerciseId: workoutExercise.exerciseId,
      // Mirrors estimateOneRepMax
      e1rm: sql<
        number | null
      >`max(case when ${set.reps} = 1 then ${set.weightKg} else ${set.weightKg} * (1 + ${set.reps} / 30.0) end)`.mapWith(
        Number,
      ),
      topSet: max(set.weightKg),
      maxReps: sql<
        number | null
      >`max(${set.reps}) filter (where ${set.weightKg} = 0)`.mapWith(Number),
    })
    .from(set)
    .innerJoin(workoutExercise, eq(workoutExercise.id, set.workoutExerciseId))
    .innerJoin(workout, eq(workout.id, workoutExercise.workoutId))
    .where(
      and(
        eq(workout.userId, userId),
        inArray(workoutExercise.exerciseId, [...grouped.keys()]),
        lt(workout.startedAt, startedAt),
      ),
    )
    .groupBy(workoutExercise.exerciseId);

  // An exercise's first session has no row here, so it sets no records
  return previous.flatMap((best) => {
    const e = grouped.get(best.exerciseId)!;
    return findRecords(e.sets, e.isBodyweight, best).map((record) => ({
      ...record,
      exerciseId: e.exerciseId,
    }));
  });
}

/** A workout with its exercises, sets and the records it set */
async function loadWorkout(database: typeof db, where: SQL | undefined) {
  const row = await database.query.workout.findFirst({
    where,
    with: {
      exercises: {
        orderBy: asc(workoutExercise.position),
        with: {
          exercise: true,
          sets: { orderBy: asc(set.position) },
        },
      },
    },
  });

  if (!row) return null;

  const records = await findWorkoutRecords(
    database,
    row.userId,
    row.startedAt,
    row.exercises
      .filter((e) => !isCardio(e.exercise.muscleGroup))
      .map((e) => ({
        exerciseId: e.exerciseId,
        isBodyweight: e.exercise.isBodyweight,
        sets: e.sets,
      })),
  );

  return { ...row, records };
}

/**
 * The public view behind a share link: exercises and sets only, without the
 * owner, any notes or row ids. Exercises and sets get ids from their position
 * (`"1"`, `"1.0"`), enough for React keys and for records to point at a set.
 */
export async function getSharedWorkout(database: typeof db, shareId: string) {
  if (!z.uuid().safeParse(shareId).success) return null;

  const row = await loadWorkout(database, eq(workout.shareId, shareId));
  if (!row) return null;

  const publicSetIds = new Map(
    row.exercises.flatMap((e, i) => e.sets.map((s, j) => [s.id, `${i}.${j}`])),
  );

  return {
    startedAt: row.startedAt,
    finishedAt: row.finishedAt,
    records: row.records.map((r) => ({
      setId: publicSetIds.get(r.setId)!,
      metric: r.metric,
    })),
    exercises: row.exercises.map((e, i) => ({
      id: String(i),
      exercise: {
        name: e.exercise.name,
        slug: e.exercise.slug,
        muscleGroup: e.exercise.muscleGroup,
        isBodyweight: e.exercise.isBodyweight,
        oneRepPerSet: e.exercise.oneRepPerSet,
      },
      sets: e.sets.map((s, j) => ({
        id: `${i}.${j}`,
        weightKg: s.weightKg,
        reps: s.reps,
        durationSeconds: s.durationSeconds,
        distanceKm: s.distanceKm,
      })),
    })),
  };
}

export type SharedWorkout = NonNullable<
  Awaited<ReturnType<typeof getSharedWorkout>>
>;

export const workoutRouter = createTRPCRouter({
  /**
   * Creates or replaces a whole workout. Ids come from the device, so a
   * retried sync after a dropped connection just overwrites the same rows.
   */
  save: authenticatedProcedure
    .input(workoutSaveSchema)
    .mutation(({ ctx, input }) =>
      ctx.db.transaction(async (tx) => {
        const values = {
          startedAt: input.startedAt,
          finishedAt: input.finishedAt,
          note: input.note || null,
        };

        /*
         * First, so it doubles as the lock: the conflicting row (or another
         * transaction's uncommitted insert of it) stays locked until commit,
         * so concurrent saves of one workout replace its children in turn.
         * The `setWhere` makes the ownership check part of the same write;
         * a workout owned by someone else is locked but not updated, and
         * returns no row.
         */
        const [owned] = await tx
          .insert(workout)
          .values({ id: input.id, userId: ctx.user.id, ...values })
          .onConflictDoUpdate({
            target: workout.id,
            set: values,
            setWhere: eq(workout.userId, ctx.user.id),
          })
          .returning({ id: workout.id });

        if (!owned) throw new TRPCError({ code: "NOT_FOUND" });

        const exerciseIds = [
          ...new Set(input.exercises.map((e) => e.exerciseId)),
        ];
        const visible = await tx
          .select({
            id: exercise.id,
            name: exercise.name,
            slug: exercise.slug,
            muscleGroup: exercise.muscleGroup,
            isBodyweight: exercise.isBodyweight,
          })
          .from(exercise)
          .where(
            and(
              inArray(exercise.id, exerciseIds),
              or(isNull(exercise.userId), eq(exercise.userId, ctx.user.id)),
            ),
          );

        if (visible.length !== exerciseIds.length) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "UNKNOWN_EXERCISE" satisfies ErrorCode,
          });
        }

        const cardioIds = new Set(
          visible.filter((e) => isCardio(e.muscleGroup)).map((e) => e.id),
        );
        const mismatched = input.exercises.some((e) =>
          e.sets.some(
            (s) => "durationSeconds" in s !== cardioIds.has(e.exerciseId),
          ),
        );

        if (mismatched) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "SET_TYPE_MISMATCH" satisfies ErrorCode,
          });
        }

        // Sets cascade with their workout exercise
        await tx
          .delete(workoutExercise)
          .where(eq(workoutExercise.workoutId, input.id));

        await tx.insert(workoutExercise).values(
          input.exercises.map((e, position) => ({
            id: e.id,
            workoutId: input.id,
            exerciseId: e.exerciseId,
            position,
            note: e.note || null,
          })),
        );

        await tx.insert(set).values(
          input.exercises.flatMap((e) =>
            e.sets.map((s, position) => ({
              id: s.id,
              workoutExerciseId: e.id,
              position,
              ...("durationSeconds" in s
                ? {
                    weightKg: 0,
                    reps: 0,
                    durationSeconds: s.durationSeconds,
                    distanceKm: s.distanceKm,
                  }
                : { weightKg: s.weightKg, reps: s.reps }),
            })),
          ),
        );

        const strength = new Map(
          visible.filter((e) => !cardioIds.has(e.id)).map((e) => [e.id, e]),
        );
        const records = await findWorkoutRecords(
          tx,
          ctx.user.id,
          input.startedAt,
          input.exercises.flatMap((e) => {
            const info = strength.get(e.exerciseId);
            return info
              ? [
                  {
                    exerciseId: e.exerciseId,
                    isBodyweight: info.isBodyweight,
                    sets: e.sets.flatMap((s) => ("reps" in s ? [s] : [])),
                  },
                ]
              : [];
          }),
        );

        return {
          id: input.id,
          records: records.map((r) => ({
            ...r,
            exerciseName: strength.get(r.exerciseId)!.name,
            exerciseSlug: strength.get(r.exerciseId)!.slug,
          })),
        };
      }),
    ),

  remove: authenticatedProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .delete(workout)
        .where(and(eq(workout.id, input.id), eq(workout.userId, ctx.user.id)))
        .returning({ id: workout.id });

      if (!row) throw new TRPCError({ code: "NOT_FOUND" });

      return row;
    }),

  byId: authenticatedProcedure
    .input(z.object({ id: z.uuid() }))
    .query(async ({ ctx, input }) => {
      const row = await loadWorkout(
        ctx.db,
        and(eq(workout.id, input.id), eq(workout.userId, ctx.user.id)),
      );

      if (!row) throw new TRPCError({ code: "NOT_FOUND" });

      return row;
    }),

  /** Gives the workout a public link, reusing the one it already has */
  share: authenticatedProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      const owned = and(
        eq(workout.id, input.id),
        eq(workout.userId, ctx.user.id),
      );
      const [row] = await ctx.db
        .update(workout)
        .set({ shareId: sql`coalesce(${workout.shareId}, gen_random_uuid())` })
        .where(owned)
        .returning({ shareId: workout.shareId });

      if (!row?.shareId) throw new TRPCError({ code: "NOT_FOUND" });

      return { shareId: row.shareId };
    }),

  /** Revokes the public link; sharing again makes a new one */
  unshare: authenticatedProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .update(workout)
        .set({ shareId: null })
        .where(and(eq(workout.id, input.id), eq(workout.userId, ctx.user.id)))
        .returning({ id: workout.id });

      if (!row) throw new TRPCError({ code: "NOT_FOUND" });
    }),

  /** Newest first, paged by `startedAt` */
  list: authenticatedProcedure
    .input(z.object({ cursor: z.date().nullish() }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.db.query.workout.findMany({
        where: and(
          eq(workout.userId, ctx.user.id),
          input.cursor ? lt(workout.startedAt, input.cursor) : undefined,
        ),
        orderBy: desc(workout.startedAt),
        limit: PAGE_SIZE + 1,
        with: {
          exercises: {
            orderBy: asc(workoutExercise.position),
            columns: { id: true, exerciseId: true },
            with: {
              exercise: { columns: { name: true, slug: true } },
              sets: {
                columns: {
                  weightKg: true,
                  reps: true,
                  durationSeconds: true,
                  distanceKm: true,
                },
              },
            },
          },
        },
      });

      const items = rows.slice(0, PAGE_SIZE);

      return {
        items,
        nextCursor:
          rows.length > PAGE_SIZE ? items[items.length - 1]!.startedAt : null,
      };
    }),

  /** How many workouts each exercise was logged in, for ranking suggestions */
  exerciseUsage: authenticatedProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        exerciseId: workoutExercise.exerciseId,
        workouts: count(workoutExercise.id),
      })
      .from(workoutExercise)
      .innerJoin(workout, eq(workout.id, workoutExercise.workoutId))
      .where(eq(workout.userId, ctx.user.id))
      .groupBy(workoutExercise.exerciseId);

    return Object.fromEntries(rows.map((r) => [r.exerciseId, r.workouts]));
  }),

  /** Sets from the most recent other workout that included each exercise */
  lastPerformance: authenticatedProcedure
    .input(
      z.object({
        exerciseIds: z.array(z.uuid()).max(50),
        excludeWorkoutId: z.uuid(),
      }),
    )
    .query(async ({ ctx, input }) => {
      if (input.exerciseIds.length === 0) return {};

      const latest = await ctx.db
        .selectDistinctOn([workoutExercise.exerciseId], {
          id: workoutExercise.id,
          exerciseId: workoutExercise.exerciseId,
          startedAt: workout.startedAt,
        })
        .from(workoutExercise)
        .innerJoin(workout, eq(workout.id, workoutExercise.workoutId))
        .where(
          and(
            eq(workout.userId, ctx.user.id),
            ne(workout.id, input.excludeWorkoutId),
            inArray(workoutExercise.exerciseId, input.exerciseIds),
          ),
        )
        .orderBy(workoutExercise.exerciseId, desc(workout.startedAt));

      if (latest.length === 0) return {};

      const sets = await ctx.db
        .select({
          workoutExerciseId: set.workoutExerciseId,
          weightKg: set.weightKg,
          reps: set.reps,
          durationSeconds: set.durationSeconds,
          distanceKm: set.distanceKm,
        })
        .from(set)
        .where(
          inArray(
            set.workoutExerciseId,
            latest.map((row) => row.id),
          ),
        )
        .orderBy(asc(set.position));

      return Object.fromEntries(
        latest.map((row) => [
          row.exerciseId,
          {
            startedAt: row.startedAt,
            sets: sets.filter((s) => s.workoutExerciseId === row.id),
          },
        ]),
      ) as Record<string, { startedAt: Date; sets: LoggedSet[] }>;
    }),
});
