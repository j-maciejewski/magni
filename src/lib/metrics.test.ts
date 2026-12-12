import { describe, expect, it } from "vitest";

import { estimateOneRepMax, findRecords, summarizeSession } from "./metrics";

describe("estimateOneRepMax", () => {
  it("uses Epley, with a single rep as the max itself", () => {
    expect(estimateOneRepMax(100, 1)).toBe(100);
    expect(estimateOneRepMax(100, 5)).toBeCloseTo(116.67, 2);
  });
});

describe("summarizeSession", () => {
  it("rolls a workout's sets into one point per metric", () => {
    const point = summarizeSession("w1", new Date(0), [
      { weightKg: 100, reps: 5, durationSeconds: null, distanceKm: null },
      { weightKg: 90, reps: 8, durationSeconds: null, distanceKm: null },
    ]);

    expect(point).toMatchObject({ topSet: 100, volume: 1220, maxReps: 8 });
    expect(point.e1rm).toBeCloseTo(116.67, 2);
  });
});

describe("findRecords", () => {
  const sets = [
    { id: "s1", weightKg: 100, reps: 5 },
    { id: "s2", weightKg: 105, reps: 1 },
  ];

  it("reports the best set per metric that beats earlier workouts", () => {
    expect(
      findRecords(sets, false, { e1rm: 110, topSet: 100, maxReps: null }),
    ).toEqual([
      { setId: "s1", metric: "e1rm", value: expect.closeTo(116.67, 2) },
      { setId: "s2", metric: "topSet", value: 105 },
    ]);
  });

  it("sets no records on an exercise's first session", () => {
    expect(
      findRecords(sets, false, { e1rm: null, topSet: null, maxReps: null }),
    ).toEqual([]);
  });

  it("only counts unweighted sets for bodyweight rep records", () => {
    expect(
      findRecords(
        [
          { id: "weighted", weightKg: 20, reps: 15 },
          { id: "bw", weightKg: 0, reps: 12 },
        ],
        true,
        { e1rm: null, topSet: null, maxReps: 10 },
      ),
    ).toEqual([{ setId: "bw", metric: "maxReps", value: 12 }]);
  });
});
