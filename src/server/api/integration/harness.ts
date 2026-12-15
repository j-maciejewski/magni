/**
 * Shared setup for `*.integration.test.ts`: real routers on a real Postgres,
 * called as throwaway users. Point DATABASE_URL at a migrated and seeded
 * database; nothing here touches rows it didn't create.
 */
import { randomUUID } from "node:crypto";
import { and, eq, inArray, isNull } from "drizzle-orm";

import {
  isCardio,
  type RoutineSaveInput,
  type WorkoutSaveInput,
} from "@/constants";
import { appRouter } from "@/server/api/root";
import type { createTRPCContext } from "@/server/api/trpc";
import { db } from "@/server/db";
import {
  exercise,
  routine,
  user as userTable,
  workout,
} from "@/server/db/schema";

export const hasDatabase = !!process.env.DATABASE_URL;

type Context = Awaited<ReturnType<typeof createTRPCContext>>;

const createdUserIds: string[] = [];

/** A signed-in caller backed by a fresh row in `user` */
export async function createTestUser() {
  const id = `integration-${randomUUID()}`;
  const now = new Date();
  const row = {
    id,
    name: "Test Lifter",
    email: `${id}@example.test`,
    emailVerified: false,
    image: null,
    createdAt: now,
    updatedAt: now,
  };
  await db.insert(userTable).values(row);
  createdUserIds.push(id);

  const session = {
    user: row,
    session: {
      id: randomUUID(),
      token: randomUUID(),
      userId: id,
      expiresAt: new Date(now.getTime() + 60 * 60 * 1000),
      createdAt: now,
      updatedAt: now,
      ipAddress: null,
      userAgent: null,
    },
  } satisfies NonNullable<Context["session"]>;

  return {
    id,
    caller: appRouter.createCaller({ db, session, headers: new Headers() }),
  };
}

export const anonymousCaller = () =>
  appRouter.createCaller({ db, session: null, headers: new Headers() });

/**
 * Removes every user this file created. Workouts and routines go first:
 * their exercises are `on delete restrict`, so the user cascade alone could
 * trip over a custom exercise before its workout rows are gone.
 */
export async function cleanupTestUsers() {
  if (createdUserIds.length === 0) return;
  await db.delete(workout).where(inArray(workout.userId, createdUserIds));
  await db.delete(routine).where(inArray(routine.userId, createdUserIds));
  await db.delete(userTable).where(inArray(userTable.id, createdUserIds));
  createdUserIds.length = 0;
}

/** Built-in exercises from the seed, one of each kind the routers treat differently */
export async function builtInExercises() {
  const rows = await db
    .select({
      id: exercise.id,
      muscleGroup: exercise.muscleGroup,
      isBodyweight: exercise.isBodyweight,
      oneRepPerSet: exercise.oneRepPerSet,
    })
    .from(exercise)
    .where(and(isNull(exercise.userId), isNull(exercise.archivedAt)))
    .orderBy(exercise.slug);

  const pick = (
    predicate: (row: (typeof rows)[number]) => boolean,
    nth = 0,
  ) => {
    const row = rows.filter(predicate)[nth];
    if (!row) throw new Error("Seed the database before integration tests");
    return row.id;
  };
  const weighted = (e: (typeof rows)[number]) =>
    !isCardio(e.muscleGroup) && !e.isBodyweight && !e.oneRepPerSet;

  return {
    barbell: pick(weighted),
    other: pick(weighted, 1),
    bodyweight: pick((e) => !isCardio(e.muscleGroup) && e.isBodyweight),
    cardio: pick((e) => isCardio(e.muscleGroup)),
  };
}

type DraftExercise = {
  exerciseId: string;
  note?: string;
  /** `[weightKg, reps]` for strength, `{ durationSeconds }` for cardio */
  sets: ([number, number] | { durationSeconds: number })[];
};

/** A finished draft as the device would sync it, with fresh client ids */
export function workoutDraft(
  exercises: DraftExercise[],
  {
    startedAt = new Date("2026-03-02T17:00:00Z"),
    minutes = 60,
    note = "",
  }: { startedAt?: Date; minutes?: number; note?: string } = {},
): WorkoutSaveInput {
  return {
    id: randomUUID(),
    startedAt,
    finishedAt: new Date(startedAt.getTime() + minutes * 60 * 1000),
    note,
    exercises: exercises.map((e) => ({
      id: randomUUID(),
      exerciseId: e.exerciseId,
      note: e.note ?? "",
      sets: e.sets.map((s) =>
        Array.isArray(s)
          ? { id: randomUUID(), weightKg: s[0], reps: s[1] }
          : {
              id: randomUUID(),
              durationSeconds: s.durationSeconds,
              distanceKm: null,
            },
      ),
    })),
  };
}

export function routineDraft(exerciseIds: string[]): RoutineSaveInput {
  return {
    id: randomUUID(),
    name: "Push day",
    exercises: exerciseIds.map((exerciseId) => ({
      id: randomUUID(),
      exerciseId,
      setCount: 3,
    })),
  };
}

/** Rows a workout owns, counted straight from the tables */
export async function countWorkoutRows(workoutId: string) {
  const row = await db.query.workout.findFirst({
    where: eq(workout.id, workoutId),
    with: { exercises: { with: { sets: true } } },
  });
  return {
    workouts: row ? 1 : 0,
    exercises: row?.exercises.length ?? 0,
    sets: row?.exercises.reduce((n, e) => n + e.sets.length, 0) ?? 0,
  };
}

export { db };
