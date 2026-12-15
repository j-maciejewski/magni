import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  estimateOneRepMax,
  findRecords,
  type PersonalRecord,
} from "@/lib/metrics";
import { getSharedWorkout } from "@/server/api/routers/workout";
import { workout } from "@/server/db/schema";

import {
  builtInExercises,
  cleanupTestUsers,
  countWorkoutRows,
  createTestUser,
  db,
  hasDatabase,
  workoutDraft,
} from "./harness";

describe.skipIf(!hasDatabase)("workout router on Postgres", () => {
  let ex: Awaited<ReturnType<typeof builtInExercises>>;

  beforeAll(async () => {
    ex = await builtInExercises();
  });

  afterAll(cleanupTestUsers);

  describe("save", () => {
    it("round-trips a workout through byId", async () => {
      const { caller } = await createTestUser();
      const draft = workoutDraft(
        [
          {
            exerciseId: ex.barbell,
            note: "Belt on",
            sets: [
              [60, 8],
              [62.5, 6],
            ],
          },
          { exerciseId: ex.cardio, sets: [{ durationSeconds: 600 }] },
        ],
        { note: "Felt strong" },
      );

      await caller.workout.save(draft);
      const saved = await caller.workout.byId({ id: draft.id });

      expect(saved.note).toBe("Felt strong");
      expect(saved.exercises.map((e) => e.id)).toEqual(
        draft.exercises.map((e) => e.id),
      );
      expect(saved.exercises[0]!.sets.map((s) => [s.weightKg, s.reps])).toEqual(
        [
          [60, 8],
          [62.5, 6],
        ],
      );
      expect(saved.exercises[1]!.sets[0]).toMatchObject({
        weightKg: 0,
        reps: 0,
        durationSeconds: 600,
      });
    });

    it("is idempotent when the same draft syncs twice", async () => {
      const { caller } = await createTestUser();
      const draft = workoutDraft([
        {
          exerciseId: ex.barbell,
          sets: [
            [100, 5],
            [100, 5],
            [100, 5],
          ],
        },
      ]);

      const first = await caller.workout.save(draft);
      const before = await caller.workout.byId({ id: draft.id });
      const second = await caller.workout.save(draft);
      const after = await caller.workout.byId({ id: draft.id });

      expect(second).toEqual(first);
      expect(after).toEqual({ ...before, updatedAt: after.updatedAt });
      expect(await countWorkoutRows(draft.id)).toEqual({
        workouts: 1,
        exercises: 1,
        sets: 3,
      });
    });

    it("replaces the children on an edited resave", async () => {
      const { caller } = await createTestUser();
      const draft = workoutDraft([
        {
          exerciseId: ex.barbell,
          sets: [
            [100, 5],
            [100, 5],
          ],
        },
        { exerciseId: ex.other, sets: [[40, 10]] },
      ]);
      await caller.workout.save(draft);

      const edited = {
        ...draft,
        exercises: [
          {
            ...draft.exercises[0]!,
            sets: draft.exercises[0]!.sets.slice(0, 1),
          },
        ],
      };
      await caller.workout.save(edited);

      expect(await countWorkoutRows(draft.id)).toEqual({
        workouts: 1,
        exercises: 1,
        sets: 1,
      });
    });

    // Two tabs (or a tab and the service worker's retry) running DraftSync at
    // once used to race on the delete and re-insert of child rows
    it.each([
      ["a new draft", false],
      ["an already-saved workout", true],
    ])(
      "serialises concurrent saves of %s into one workout",
      async (_, presaved) => {
        const { caller } = await createTestUser();

        for (let round = 0; round < 5; round++) {
          const draft = workoutDraft([
            {
              exerciseId: ex.barbell,
              sets: [
                [80, 5],
                [85, 5],
                [90, 3],
              ],
            },
            { exerciseId: ex.cardio, sets: [{ durationSeconds: 300 }] },
          ]);
          if (presaved) await caller.workout.save(draft);

          const results = await Promise.allSettled(
            Array.from({ length: 6 }, () => caller.workout.save(draft)),
          );

          expect(results.filter((r) => r.status === "rejected")).toEqual([]);
          expect(await countWorkoutRows(draft.id)).toEqual({
            workouts: 1,
            exercises: 2,
            sets: 4,
          });
        }
      },
    );

    it("rejects a workout that finishes before it starts", async () => {
      const { caller } = await createTestUser();
      const draft = workoutDraft(
        [{ exerciseId: ex.barbell, sets: [[60, 5]] }],
        {
          minutes: -5,
        },
      );

      await expect(caller.workout.save(draft)).rejects.toMatchObject({
        code: "BAD_REQUEST",
      });
      expect(await countWorkoutRows(draft.id)).toMatchObject({ workouts: 0 });
    });

    it("rejects strength sets on a cardio exercise", async () => {
      const { caller } = await createTestUser();
      const draft = workoutDraft([{ exerciseId: ex.cardio, sets: [[60, 5]] }]);

      await expect(caller.workout.save(draft)).rejects.toMatchObject({
        code: "BAD_REQUEST",
        message: "SET_TYPE_MISMATCH",
      });
      // The transaction rolls back the workout row it had already written
      expect(await countWorkoutRows(draft.id)).toMatchObject({ workouts: 0 });
    });
  });

  describe("personal records", () => {
    /**
     * What the app would say on its own: the best earlier value per metric,
     * worked out with `estimateOneRepMax`, then `findRecords`.
     */
    function expectedRecords(
      history: [number, number][],
      sets: { id: string; weightKg: number; reps: number }[],
    ): PersonalRecord[] {
      return findRecords(sets, false, {
        e1rm: Math.max(...history.map(([w, r]) => estimateOneRepMax(w, r))),
        topSet: Math.max(...history.map(([w]) => w)),
        maxReps: null,
      });
    }

    const byMetric = (records: PersonalRecord[]) =>
      [...records].sort((a, b) => a.metric.localeCompare(b.metric));

    // Ties are the interesting cases: equal e1RMs reached by different
    // weight × reps, where numeric SQL and float JS round differently
    it.each<{
      name: string;
      history: [number, number][];
      next: [number, number][];
    }>([
      {
        name: "a heavier single and a higher e1RM",
        history: [
          [100, 5],
          [110, 1],
        ],
        next: [
          [105, 5],
          [112.5, 1],
        ],
      },
      {
        name: "an equal e1RM from a different rep range",
        history: [[90, 10]],
        next: [
          [100, 6],
          [120, 1],
        ],
      },
      {
        name: "the same set again",
        history: [[102.5, 7]],
        next: [[102.5, 7]],
      },
      {
        name: "a beat by the smallest plate",
        history: [[87.5, 9]],
        next: [[88.75, 9]],
      },
      {
        name: "fractional weights over thirds",
        history: [
          [61.25, 11],
          [70, 3],
        ],
        next: [
          [61.25, 12],
          [72.5, 2],
          [67.5, 3],
        ],
      },
    ])("match estimateOneRepMax for $name", async ({ history, next }) => {
      const { caller } = await createTestUser();
      await caller.workout.save(
        workoutDraft([{ exerciseId: ex.barbell, sets: history }], {
          startedAt: new Date("2026-01-05T17:00:00Z"),
        }),
      );

      const draft = workoutDraft([{ exerciseId: ex.barbell, sets: next }], {
        startedAt: new Date("2026-01-12T17:00:00Z"),
      });
      const sets = draft.exercises[0]!.sets.map((s) => ({
        id: s.id,
        weightKg: "weightKg" in s ? s.weightKg : 0,
        reps: "reps" in s ? s.reps : 0,
      }));
      const expected = byMetric(expectedRecords(history, sets));

      const saved = await caller.workout.save(draft);
      const reloaded = await caller.workout.byId({ id: draft.id });

      for (const records of [saved.records, reloaded.records]) {
        const actual = byMetric(records);
        expect(actual.map(({ setId, metric }) => ({ setId, metric }))).toEqual(
          expected.map(({ setId, metric }) => ({ setId, metric })),
        );
        actual.forEach((r, i) => {
          expect(r.value).toBeCloseTo(expected[i]!.value, 9);
        });
      }
    });

    it("counts only unweighted reps on bodyweight exercises", async () => {
      const { caller } = await createTestUser();
      await caller.workout.save(
        workoutDraft(
          [
            {
              exerciseId: ex.bodyweight,
              sets: [
                [0, 10],
                [20, 15],
              ],
            },
          ],
          {
            startedAt: new Date("2026-01-05T17:00:00Z"),
          },
        ),
      );

      const draft = workoutDraft(
        [
          {
            exerciseId: ex.bodyweight,
            sets: [
              [10, 14],
              [0, 12],
            ],
          },
        ],
        { startedAt: new Date("2026-01-12T17:00:00Z") },
      );
      const { records } = await caller.workout.save(draft);

      expect(records).toMatchObject([
        {
          setId: draft.exercises[0]!.sets[1]!.id,
          metric: "maxReps",
          value: 12,
        },
      ]);
    });
  });

  describe("share", () => {
    it("exposes no note, owner or internal id", async () => {
      const { id: userId, caller } = await createTestUser();
      // A first session, so the shared one has a PR to point at
      await caller.workout.save(
        workoutDraft([{ exerciseId: ex.barbell, sets: [[100, 5]] }], {
          startedAt: new Date("2026-01-05T17:00:00Z"),
        }),
      );
      const draft = workoutDraft(
        [
          {
            exerciseId: ex.barbell,
            note: "Private cue about my shoulder",
            sets: [
              [100, 6],
              [100, 5],
            ],
          },
          { exerciseId: ex.cardio, sets: [{ durationSeconds: 900 }] },
        ],
        {
          startedAt: new Date("2026-01-12T17:00:00Z"),
          note: "Private workout note",
        },
      );
      await caller.workout.save(draft);

      const { shareId } = await caller.workout.share({ id: draft.id });
      const shared = await getSharedWorkout(db, shareId);
      const json = JSON.stringify(shared);

      const secrets = [
        userId,
        `${userId}@example.test`,
        "Test Lifter",
        "Private workout note",
        "Private cue about my shoulder",
        draft.id,
        shareId,
        ex.barbell,
        ex.cardio,
        ...draft.exercises.flatMap((e) => [e.id, ...e.sets.map((s) => s.id)]),
      ];
      for (const secret of secrets) expect(json).not.toContain(secret);

      expect(Object.keys(shared!).sort()).toEqual([
        "exercises",
        "finishedAt",
        "records",
        "startedAt",
      ]);
      expect(shared!.exercises.map((e) => e.id)).toEqual(["0", "1"]);
      expect(shared!.exercises[0]!.sets.map((s) => s.id)).toEqual([
        "0.0",
        "0.1",
      ]);

      // Records still point at the right set after the ids are swapped
      expect(shared!.records).toEqual([{ setId: "0.0", metric: "e1rm" }]);
    });

    it("reuses the link, and a revoked link stops resolving", async () => {
      const { caller } = await createTestUser();
      const draft = workoutDraft([{ exerciseId: ex.barbell, sets: [[60, 5]] }]);
      await caller.workout.save(draft);

      const first = await caller.workout.share({ id: draft.id });
      const again = await caller.workout.share({ id: draft.id });
      expect(again).toEqual(first);

      await caller.workout.unshare({ id: draft.id });
      expect(await getSharedWorkout(db, first.shareId)).toBeNull();

      const [row] = await db
        .select({ shareId: workout.shareId })
        .from(workout)
        .where(eq(workout.id, draft.id));
      expect(row?.shareId).toBeNull();
    });

    it("returns null for a malformed share id", async () => {
      expect(await getSharedWorkout(db, "not-a-uuid")).toBeNull();
    });
  });

  it("surfaces validation failures as TRPCError", async () => {
    const { caller } = await createTestUser();
    await expect(
      caller.workout.byId({ id: "not-a-uuid" }),
    ).rejects.toBeInstanceOf(TRPCError);
  });
});
