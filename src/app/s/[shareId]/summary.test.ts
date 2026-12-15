import { describe, expect, it } from "vitest";

import type { SharedWorkout } from "@/server/api/routers/workout";

import { summarizeSharedWorkout } from "./summary";

type Exercise = SharedWorkout["exercises"][number];

const exercise = (
  id: string,
  sets: [weightKg: number, reps: number][],
  overrides: Partial<Exercise["exercise"]> = {},
): Exercise => ({
  id,
  exercise: {
    name: id,
    slug: null,
    muscleGroup: "chest",
    isBodyweight: false,
    oneRepPerSet: false,
    ...overrides,
  },
  sets: sets.map(([weightKg, reps], i) => ({
    id: `${id}-${i}`,
    weightKg,
    reps,
    durationSeconds: null,
    distanceKm: null,
  })),
});

const workout = (
  exercises: Exercise[],
  recordSetIds: string[] = [],
): SharedWorkout => ({
  startedAt: new Date(0),
  finishedAt: null,
  records: recordSetIds.map((setId) => ({ setId, metric: "topSet" })),
  exercises,
});

describe("summarizeSharedWorkout", () => {
  it("adds up volume, sets and exercises", () => {
    const summary = summarizeSharedWorkout(
      workout([
        exercise("bench", [
          [100, 5],
          [90, 8],
        ]),
        exercise("row", [[60.5, 10]]),
      ]),
    );

    expect(summary).toMatchObject({ volumeKg: 1825, sets: 3, exercises: 2 });
  });

  it("counts a set with several records as one PR", () => {
    const summary = summarizeSharedWorkout({
      ...workout([exercise("bench", [[100, 5]])]),
      records: [
        { setId: "bench-0", metric: "topSet" },
        { setId: "bench-0", metric: "e1rm" },
      ],
    });

    expect(summary.records).toBe(1);
  });

  it("shows each exercise's heaviest set, most reps breaking a tie", () => {
    const [lift] = summarizeSharedWorkout(
      workout([
        exercise("squat", [
          [140, 3],
          [140, 5],
          [120, 8],
        ]),
      ]),
    ).topLifts;

    expect(lift).toMatchObject({ kind: "strength", weightKg: 140, reps: 5 });
  });

  it("puts PRs first, then the heaviest lifts, then cardio", () => {
    const { topLifts } = summarizeSharedWorkout(
      workout(
        [
          exercise("run", [[0, 1]], { muscleGroup: "cardio" }),
          exercise("curl", [[20, 10]]),
          exercise("deadlift", [[180, 3]]),
          exercise("pullup", [[0, 12]], { isBodyweight: true }),
          exercise("press", [[60, 5]]),
        ],
        ["curl-0"],
      ),
    );

    expect(topLifts.map((l) => l.id)).toEqual([
      "curl",
      "deadlift",
      "press",
      "pullup",
    ]);
    expect(topLifts[0]!.hasRecord).toBe(true);
  });

  it("sums cardio time and distance", () => {
    const run = exercise("run", [], { muscleGroup: "cardio" });
    run.sets = [
      {
        id: "a",
        weightKg: 0,
        reps: 0,
        durationSeconds: 600,
        distanceKm: 2,
      },
      {
        id: "b",
        weightKg: 0,
        reps: 0,
        durationSeconds: 300,
        distanceKm: null,
      },
    ];

    expect(summarizeSharedWorkout(workout([run])).topLifts[0]).toMatchObject({
      kind: "cardio",
      durationSeconds: 900,
      distanceKm: 2,
    });
  });
});
