import { TRPCError } from "@trpc/server";
import { and, asc, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { z } from "zod";

import {
  type ErrorCode,
  type ExerciseFormValues,
  exerciseFormSchema,
  isCardio,
} from "@/constants";
import { authenticatedProcedure, createTRPCRouter } from "@/server/api/trpc";
import { exercise, routineExercise, workoutExercise } from "@/server/db/schema";

/** Built-in exercises plus the user's own */
const visibleTo = (userId: string) =>
  or(isNull(exercise.userId), eq(exercise.userId, userId));

const toRow = ({
  musclewikiUrl,
  cue,
  secondaryMuscles,
  ...values
}: ExerciseFormValues) => ({
  ...values,
  secondaryMuscles: [...new Set(secondaryMuscles)].filter(
    (group) => group !== values.muscleGroup && !isCardio(group),
  ),
  musclewikiUrl: musclewikiUrl || null,
  cue: cue || null,
});

const ownedBy = (id: string, userId: string) =>
  and(eq(exercise.id, id), eq(exercise.userId, userId));

/**
 * What lists, pickers and the workout screen need. The clips, MuscleWiki link
 * and dates stay behind `byId`, so the list that every screen loads and that
 * is persisted for offline use is about a third of the full rows.
 */
const listColumns = {
  id: exercise.id,
  userId: exercise.userId,
  slug: exercise.slug,
  name: exercise.name,
  muscleGroup: exercise.muscleGroup,
  secondaryMuscles: exercise.secondaryMuscles,
  equipment: exercise.equipment,
  isBodyweight: exercise.isBodyweight,
  oneRepPerSet: exercise.oneRepPerSet,
  imageUrl: exercise.imageUrl,
  cue: exercise.cue,
  hasVideo: sql<boolean>`jsonb_array_length(${exercise.videos}) > 0`,
};

export const exerciseRouter = createTRPCRouter({
  list: authenticatedProcedure.query(({ ctx }) =>
    ctx.db
      .select(listColumns)
      .from(exercise)
      .where(and(visibleTo(ctx.user.id), isNull(exercise.archivedAt)))
      .orderBy(asc(exercise.name)),
  ),

  byId: authenticatedProcedure
    .input(z.object({ id: z.uuid() }))
    .query(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .select()
        .from(exercise)
        .where(and(eq(exercise.id, input.id), visibleTo(ctx.user.id)));

      if (!row) throw new TRPCError({ code: "NOT_FOUND" });

      return row;
    }),

  /** Includes archived exercises, for showing old workouts. Same shape as `list` */
  byIds: authenticatedProcedure
    .input(z.object({ ids: z.array(z.uuid()).max(100) }))
    .query(({ ctx, input }) =>
      input.ids.length === 0
        ? []
        : ctx.db
            .select(listColumns)
            .from(exercise)
            .where(
              and(inArray(exercise.id, input.ids), visibleTo(ctx.user.id)),
            ),
    ),

  create: authenticatedProcedure
    .input(exerciseFormSchema)
    .mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .insert(exercise)
        .values({ ...toRow(input), userId: ctx.user.id })
        .returning();

      return row!;
    }),

  update: authenticatedProcedure
    .input(exerciseFormSchema.extend({ id: z.uuid() }))
    .mutation(async ({ ctx, input: { id, ...values } }) => {
      const [current] = await ctx.db
        .select({ muscleGroup: exercise.muscleGroup })
        .from(exercise)
        .where(ownedBy(id, ctx.user.id));

      if (!current) throw new TRPCError({ code: "NOT_FOUND" });

      // Logged sets are either time and distance or weight × reps
      if (isCardio(current.muscleGroup) !== isCardio(values.muscleGroup)) {
        const [used] = await ctx.db
          .select({ id: workoutExercise.id })
          .from(workoutExercise)
          .where(eq(workoutExercise.exerciseId, id))
          .limit(1);

        if (used) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "EXERCISE_CARDIO_LOCKED" satisfies ErrorCode,
          });
        }
      }

      const [row] = await ctx.db
        .update(exercise)
        .set(toRow(values))
        .where(ownedBy(id, ctx.user.id))
        .returning();

      if (!row) throw new TRPCError({ code: "NOT_FOUND" });

      return row;
    }),

  /** Archives instead of deleting when a workout or routine uses it */
  remove: authenticatedProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [[logged], [planned]] = await Promise.all([
        ctx.db
          .select({ id: workoutExercise.id })
          .from(workoutExercise)
          .where(eq(workoutExercise.exerciseId, input.id))
          .limit(1),
        ctx.db
          .select({ id: routineExercise.id })
          .from(routineExercise)
          .where(eq(routineExercise.exerciseId, input.id))
          .limit(1),
      ]);
      const used = logged ?? planned;

      const [row] = used
        ? await ctx.db
            .update(exercise)
            .set({ archivedAt: new Date() })
            .where(ownedBy(input.id, ctx.user.id))
            .returning({ id: exercise.id })
        : await ctx.db
            .delete(exercise)
            .where(ownedBy(input.id, ctx.user.id))
            .returning({ id: exercise.id });

      if (!row) throw new TRPCError({ code: "NOT_FOUND" });

      return { archived: !!used };
    }),
});
