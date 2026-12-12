import { describe, expect, it } from "vitest";

import { findStreak, type SuggestionSource, suggestNext } from "./suggestions";

const library: SuggestionSource[] = [
  { id: "bench", slug: null, name: "Bench", muscleGroup: "chest" },
  { id: "fly", slug: null, name: "Fly", muscleGroup: "chest" },
  { id: "row", slug: null, name: "Row", muscleGroup: "back" },
  { id: "pulldown", slug: null, name: "Pulldown", muscleGroup: "back" },
  { id: "squat", slug: null, name: "Squat", muscleGroup: "quads" },
];

describe("findStreak", () => {
  it("needs three in a row of the same group", () => {
    expect(findStreak(["back", "chest", "chest"])).toBeNull();
    expect(findStreak(["chest", "chest", "chest"])).toEqual({
      group: "chest",
      length: 3,
    });
  });

  it("never calls a streak on full body or cardio", () => {
    expect(findStreak(["cardio", "cardio", "cardio"])).toBeNull();
  });
});

describe("suggestNext", () => {
  const base = {
    library,
    usage: {},
    focusOn: true,
    breakOn: true,
    focus: [],
  };

  it("puts the least-trained focus group first and skips used exercises", () => {
    const { exerciseIds } = suggestNext({
      ...base,
      groups: ["chest"],
      usedIds: ["bench"],
      focus: ["chest", "back"],
    });

    expect(exerciseIds).toEqual(["pulldown", "fly", "row"]);
  });

  it("suggests other groups after a streak, most-used exercises first", () => {
    const { streak, exerciseIds } = suggestNext({
      ...base,
      groups: ["chest", "chest", "chest"],
      usedIds: ["bench", "fly"],
      usage: { row: 5 },
    });

    expect(streak?.group).toBe("chest");
    expect(exerciseIds).not.toContain("fly");
    expect(exerciseIds[0]).toBe("row");
  });
});
