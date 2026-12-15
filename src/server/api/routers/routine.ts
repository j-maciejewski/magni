import { TRPCError } from "@trpc/server";
import { and, asc, eq, inArray, isNull, or } from "drizzle-orm";
import { z } from "zod";

import {
  type ErrorCode,
  routineNameSchema,
  routineSaveSchema,
} from "@/constants";
import { authenticatedProcedure, createTRPCRouter } from "@/server/api/trpc";
import { exercise, routine, routineExercise } from "@/server/db/schema";

const ownedBy = (id: string, userId: string) =>
  and(eq(routine.id, id), eq(routine.userId, userId));

export const routineRouter = createTRPCRouter({
  /** Alphabetical, with each exercise's name and muscle group */
  list: authenticatedProcedure.query(({ ctx }) =>
    ctx.db.query.routine.findMany({
      where: eq(routine.userId, ctx.user.id),
      orderBy: asc(routine.name),
      with: {
        exercises: {
          orderBy: asc(routineExercise.position),
          with: {
            exercise: {
              columns: { name: true, slug: true, muscleGroup: true },
            },
          },
        },
      },
    }),
  ),

  /** Creates or replaces a whole routine, with ids from the device */
  save: authenticatedProcedure
    .input(routineSaveSchema)
    .mutation(({ ctx, input }) =>
      ctx.db.transaction(async (tx) => {
        // Locks and checks ownership in one write, as in `workout.save`
        const [owned] = await tx
          .insert(routine)
          .values({ id: input.id, userId: ctx.user.id, name: input.name })
          .onConflictDoUpdate({
            target: routine.id,
            set: { name: input.name },
            setWhere: eq(routine.userId, ctx.user.id),
          })
          .returning({ id: routine.id });

        if (!owned) throw new TRPCError({ code: "NOT_FOUND" });

        const exerciseIds = [
          ...new Set(input.exercises.map((e) => e.exerciseId)),
        ];
        const visible = await tx
          .select({ id: exercise.id })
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

        await tx
          .delete(routineExercise)
          .where(eq(routineExercise.routineId, input.id));

        await tx.insert(routineExercise).values(
          input.exercises.map((e, position) => ({
            id: e.id,
            routineId: input.id,
            exerciseId: e.exerciseId,
            position,
            setCount: e.setCount,
          })),
        );

        return { id: input.id };
      }),
    ),

  rename: authenticatedProcedure
    .input(z.object({ id: z.uuid(), name: routineNameSchema }))
    .mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .update(routine)
        .set({ name: input.name })
        .where(ownedBy(input.id, ctx.user.id))
        .returning({ id: routine.id });

      if (!row) throw new TRPCError({ code: "NOT_FOUND" });

      return row;
    }),

  remove: authenticatedProcedure
    .input(z.object({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .delete(routine)
        .where(ownedBy(input.id, ctx.user.id))
        .returning({ id: routine.id });

      if (!row) throw new TRPCError({ code: "NOT_FOUND" });

      return row;
    }),
});
