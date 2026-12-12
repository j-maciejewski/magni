import { describe, expect, it } from "vitest";

import {
  createDraft,
  type DraftSet,
  getSetIssue,
  parseDecimal,
  parseDuration,
  toSaveInput,
  type WorkoutDraft,
} from "./workoutDraft";

const set = (overrides: Partial<DraftSet> = {}): DraftSet => ({
  id: crypto.randomUUID(),
  weightKg: "",
  reps: "",
  duration: "",
  distanceKm: "",
  ...overrides,
});

describe("parseDecimal", () => {
  it("accepts a decimal comma from Android keypads", () => {
    expect(parseDecimal("82,5")).toBe(82.5);
  });

  it("treats blank input as null and junk as NaN", () => {
    expect(parseDecimal("  ")).toBeNull();
    expect(parseDecimal("abc")).toBeNaN();
  });
});

describe("parseDuration", () => {
  it.each([
    ["30", 1800],
    ["12,5", 750],
    ["1:30", 90],
    ["1:02:03", 3723],
  ])("parses %s as %i seconds", (input, seconds) => {
    expect(parseDuration(input)).toBe(seconds);
  });

  it("rejects out-of-range or malformed clock parts", () => {
    expect(parseDuration("1:75")).toBeNaN();
    expect(parseDuration("1:2:3:4")).toBeNaN();
    expect(parseDuration("a:10")).toBeNaN();
  });
});

describe("getSetIssue", () => {
  it("ignores blank sets", () => {
    expect(getSetIssue(set(), false)).toBeNull();
  });

  it("flags weights with more than two decimals or reps that aren't whole", () => {
    expect(getSetIssue(set({ weightKg: "60.125", reps: "5" }), false)).toBe(
      "weight",
    );
    expect(getSetIssue(set({ weightKg: "60", reps: "5.5" }), false)).toBe(
      "reps",
    );
  });

  it("requires a duration on cardio sets but not a distance", () => {
    expect(getSetIssue(set({ distanceKm: "5" }), true)).toBe("duration");
    expect(getSetIssue(set({ duration: "25:00" }), true)).toBeNull();
  });
});

describe("toSaveInput", () => {
  const draft = (exercises: WorkoutDraft["exercises"]): WorkoutDraft => ({
    ...createDraft(),
    exercises,
  });

  it("drops blank sets and exercises left without any", () => {
    const result = toSaveInput(
      draft([
        {
          id: "a",
          exerciseId: "bench",
          note: "",
          sets: [set({ weightKg: "100", reps: "5" }), set()],
        },
        { id: "b", exerciseId: "row", note: "", sets: [set()] },
      ]),
      new Date(),
    );

    expect("input" in result && result.input.exercises).toEqual([
      expect.objectContaining({
        exerciseId: "bench",
        sets: [expect.objectContaining({ weightKg: 100, reps: 5 })],
      }),
    ]);
  });

  it("blocks saving a half-filled set or an empty workout", () => {
    expect(
      toSaveInput(
        draft([
          {
            id: "a",
            exerciseId: "bench",
            note: "",
            sets: [set({ weightKg: "100" })],
          },
        ]),
        new Date(),
      ),
    ).toEqual({ error: "FIX_SETS" });
    expect(toSaveInput(draft([]), new Date())).toEqual({ error: "NO_SETS" });
  });
});
