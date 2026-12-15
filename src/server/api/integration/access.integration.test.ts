import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { type ExerciseFormValues } from "@/constants";
import { appRouter } from "@/server/api/root";
import { routine, workout } from "@/server/db/schema";

import {
  anonymousCaller,
  builtInExercises,
  cleanupTestUsers,
  createTestUser,
  db,
  hasDatabase,
  routineDraft,
  workoutDraft,
} from "./harness";

type TestUser = Awaited<ReturnType<typeof createTestUser>>;
type Caller = TestUser["caller"];

const NOT_FOUND = { code: "NOT_FOUND" };

const exerciseForm: ExerciseFormValues = {
  name: "Landmine press",
  muscleGroup: "shoulders",
  secondaryMuscles: [],
  equipment: "barbell",
  isBodyweight: false,
  oneRepPerSet: false,
  musclewikiUrl: "",
  cue: "",
};

describe.skipIf(!hasDatabase)("access control on Postgres", () => {
  let alice: TestUser;
  let bob: TestUser;
  let ex: Awaited<ReturnType<typeof builtInExercises>>;
  /** Alice's own exercise, invisible to Bob */
  let custom: string;
  let aliceWorkout: ReturnType<typeof workoutDraft>;
  let aliceRoutine: ReturnType<typeof routineDraft>;
  let aliceShareId: string;

  beforeAll(async () => {
    [alice, bob, ex] = await Promise.all([
      createTestUser(),
      createTestUser(),
      builtInExercises(),
    ]);

    custom = (await alice.caller.exercise.create(exerciseForm)).id;
    aliceWorkout = workoutDraft(
      [
        { exerciseId: custom, sets: [[40, 8]] },
        { exerciseId: ex.barbell, sets: [[100, 5]] },
      ],
      { note: "Alice's note" },
    );
    await alice.caller.workout.save(aliceWorkout);
    ({ shareId: aliceShareId } = await alice.caller.workout.share({
      id: aliceWorkout.id,
    }));
    aliceRoutine = routineDraft([custom, ex.barbell]);
    await alice.caller.routine.save(aliceRoutine);
  });

  afterAll(cleanupTestUsers);

  /** Alice's data, read as Alice, to prove Bob's calls changed nothing */
  const aliceSnapshot = async () => ({
    workout: await alice.caller.workout.byId({ id: aliceWorkout.id }),
    routines: await alice.caller.routine.list(),
    exercise: await alice.caller.exercise.byId({ id: custom }),
  });

  /**
   * One check per procedure of Bob reaching for Alice's rows. Keyed by tRPC
   * path so the coverage test below fails when a procedure is added.
   */
  const asBob: Record<string, (bob: Caller) => Promise<unknown>> = {
    "workout.save": (c) =>
      expect(
        c.workout.save({
          ...workoutDraft([{ exerciseId: ex.barbell, sets: [[1, 1]] }]),
          id: aliceWorkout.id,
        }),
      ).rejects.toMatchObject(NOT_FOUND),
    "workout.remove": (c) =>
      expect(c.workout.remove({ id: aliceWorkout.id })).rejects.toMatchObject(
        NOT_FOUND,
      ),
    "workout.byId": (c) =>
      expect(c.workout.byId({ id: aliceWorkout.id })).rejects.toMatchObject(
        NOT_FOUND,
      ),
    "workout.share": (c) =>
      expect(c.workout.share({ id: aliceWorkout.id })).rejects.toMatchObject(
        NOT_FOUND,
      ),
    "workout.unshare": (c) =>
      expect(c.workout.unshare({ id: aliceWorkout.id })).rejects.toMatchObject(
        NOT_FOUND,
      ),
    "workout.list": async (c) =>
      expect(await c.workout.list({})).toEqual({ items: [], nextCursor: null }),
    "workout.exerciseUsage": async (c) =>
      expect(await c.workout.exerciseUsage()).toEqual({}),
    "workout.lastPerformance": async (c) =>
      expect(
        await c.workout.lastPerformance({
          exerciseIds: [custom, ex.barbell],
          excludeWorkoutId: randomUUID(),
        }),
      ).toEqual({}),

    "routine.list": async (c) => expect(await c.routine.list()).toEqual([]),
    "routine.save": (c) =>
      expect(
        c.routine.save({ ...routineDraft([ex.barbell]), id: aliceRoutine.id }),
      ).rejects.toMatchObject(NOT_FOUND),
    "routine.rename": (c) =>
      expect(
        c.routine.rename({ id: aliceRoutine.id, name: "Mine now" }),
      ).rejects.toMatchObject(NOT_FOUND),
    "routine.remove": (c) =>
      expect(c.routine.remove({ id: aliceRoutine.id })).rejects.toMatchObject(
        NOT_FOUND,
      ),

    "exercise.list": async (c) =>
      expect((await c.exercise.list()).map((e) => e.id)).not.toContain(custom),
    "exercise.byId": (c) =>
      expect(c.exercise.byId({ id: custom })).rejects.toMatchObject(NOT_FOUND),
    "exercise.byIds": async (c) =>
      expect(await c.exercise.byIds({ ids: [custom] })).toEqual([]),
    // Creating is never cross-user; it must land on Bob, not Alice
    "exercise.create": async (c) => {
      const created = await c.exercise.create(exerciseForm);
      expect(created.userId).toBe(bob.id);
    },
    "exercise.update": (c) =>
      expect(
        c.exercise.update({ ...exerciseForm, name: "Hijacked", id: custom }),
      ).rejects.toMatchObject(NOT_FOUND),
    "exercise.remove": (c) =>
      expect(c.exercise.remove({ id: custom })).rejects.toMatchObject(
        NOT_FOUND,
      ),

    "progress.loggedExercises": async (c) =>
      expect(await c.progress.loggedExercises()).toEqual([]),
    "progress.sessions": async (c) =>
      expect(
        await c.progress.sessions({ exerciseIds: [custom], from: null }),
      ).toEqual({ [custom]: [] }),
    "progress.muscleVolume": async (c) =>
      expect(
        await c.progress.muscleVolume({
          from: new Date("2000-01-01"),
          to: new Date("2100-01-01"),
        }),
      ).toMatchObject({ workouts: 0 }),
  };

  it("has a cross-user check for every procedure", () => {
    expect(Object.keys(asBob).sort()).toEqual(
      Object.keys(appRouter._def.procedures).sort(),
    );
  });

  it.each(Object.keys(asBob))(
    "%s keeps Alice's data from Bob",
    async (path) => {
      const before = await aliceSnapshot();
      await asBob[path]!(bob.caller);
      const after = await aliceSnapshot();

      expect(after).toEqual(before);
      expect(after.workout.shareId).toBe(aliceShareId);
    },
  );

  it("won't save Bob's workout or routine with Alice's exercise", async () => {
    await expect(
      bob.caller.workout.save(
        workoutDraft([{ exerciseId: custom, sets: [[40, 8]] }]),
      ),
    ).rejects.toMatchObject({
      code: "BAD_REQUEST",
      message: "UNKNOWN_EXERCISE",
    });
    await expect(
      bob.caller.routine.save(routineDraft([custom])),
    ).rejects.toMatchObject({
      code: "BAD_REQUEST",
      message: "UNKNOWN_EXERCISE",
    });
  });

  // The old save checked ownership with a SELECT, then upserted without a
  // guard. A save that read "no such workout" just before another user's
  // insert committed would then overwrite that user's workout.
  it.each([
    ["workout", 10],
    ["routine", 10],
  ] as const)(
    "never lets a racing %s save from another user take over",
    async (kind, rounds) => {
      // Their own pair, so the winners' rows can't leak into the checks above
      const [alice, bob] = await Promise.all([
        createTestUser(),
        createTestUser(),
      ]);

      for (let round = 0; round < rounds; round++) {
        const id = randomUUID();
        const [mine, theirs] =
          kind === "workout"
            ? [
                {
                  ...workoutDraft(
                    [{ exerciseId: ex.barbell, sets: [[100, 5]] }],
                    { note: "mine" },
                  ),
                  id,
                },
                {
                  ...workoutDraft([{ exerciseId: ex.other, sets: [[1, 1]] }], {
                    note: "theirs",
                  }),
                  id,
                },
              ]
            : [
                { ...routineDraft([ex.barbell]), id, name: "mine" },
                { ...routineDraft([ex.other]), id, name: "theirs" },
              ];

        const save = (c: Caller, input: typeof mine) =>
          kind === "workout"
            ? c.workout.save(input as ReturnType<typeof workoutDraft>)
            : c.routine.save(input as ReturnType<typeof routineDraft>);

        const results = await Promise.allSettled([
          save(alice.caller, mine),
          save(bob.caller, theirs),
        ]);

        // Exactly one wins; the loser sees NOT_FOUND, not someone else's row
        expect(results.map((r) => r.status).sort()).toEqual([
          "fulfilled",
          "rejected",
        ]);
        const lost = results.find((r) => r.status === "rejected");
        expect(lost?.reason).toMatchObject(NOT_FOUND);

        const winner = results[0]!.status === "fulfilled" ? alice : bob;
        const expected = winner === alice ? mine : theirs;

        if (kind === "workout") {
          const row = await db.query.workout.findFirst({
            where: eq(workout.id, id),
            with: { exercises: true },
          });
          const draft = expected as ReturnType<typeof workoutDraft>;
          expect(row?.userId).toBe(winner.id);
          expect(row?.note).toBe(draft.note);
          expect(row?.exercises.map((e) => e.id)).toEqual(
            draft.exercises.map((e) => e.id),
          );
        } else {
          const row = await db.query.routine.findFirst({
            where: eq(routine.id, id),
            with: { exercises: true },
          });
          const draft = expected as ReturnType<typeof routineDraft>;
          expect(row?.userId).toBe(winner.id);
          expect(row?.name).toBe(draft.name);
          expect(row?.exercises.map((e) => e.id)).toEqual(
            draft.exercises.map((e) => e.id),
          );
        }
      }
    },
  );

  it("rejects every procedure without a session", async () => {
    const caller = anonymousCaller() as unknown as Record<
      string,
      Record<string, (input?: unknown) => Promise<unknown>>
    >;

    for (const path of Object.keys(appRouter._def.procedures)) {
      const [router, procedure] = path.split(".") as [string, string];
      await expect(
        caller[router]![procedure]!(undefined),
        path,
      ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    }
  });
});
