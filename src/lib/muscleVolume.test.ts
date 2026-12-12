import { describe, expect, it } from "vitest";

import { countMuscleSets, volumeLevel, weekStart } from "./muscleVolume";

describe("countMuscleSets", () => {
  it("counts helper muscles as half a set and skips cardio", () => {
    expect(
      countMuscleSets([
        {
          muscleGroup: "chest",
          secondaryMuscles: ["triceps", "shoulders", "chest"],
          sets: 4,
        },
        { muscleGroup: "triceps", secondaryMuscles: [], sets: 3 },
        { muscleGroup: "cardio", secondaryMuscles: [], sets: 1 },
      ]),
    ).toEqual({ chest: 4, triceps: 5, shoulders: 2 });
  });
});

describe("volumeLevel", () => {
  it.each([
    [0, 0],
    [4, 1],
    [9.5, 2],
    [10, 3],
    [20, 3],
    [21, 4],
  ])("%d weekly sets is level %d", (sets, level) => {
    expect(volumeLevel(sets)).toBe(level);
  });
});

describe("weekStart", () => {
  it("returns Monday midnight, also from a Sunday", () => {
    const sunday = new Date(2026, 11, 13, 18, 30);
    expect(weekStart(0, sunday)).toEqual(new Date(2026, 11, 7));
    expect(weekStart(-1, sunday)).toEqual(new Date(2026, 10, 30));
  });
});
