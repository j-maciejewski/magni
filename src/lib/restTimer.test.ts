import { describe, expect, it } from "vitest";

import {
  adjustRest,
  countLiftedSets,
  getRemainingSeconds,
  getRemainingShare,
  isOver,
  isStale,
  MAX_REST_SECONDS,
  parseRestTimer,
  STALE_AFTER_MS,
  startRest,
} from "./restTimer";
import { createDraftExercise, type DraftExercise } from "./workoutDraft";

const NOW = 1_800_000_000_000;

describe("startRest", () => {
  it("stores the end time, not a tick count", () => {
    expect(startRest(90, NOW)).toEqual({
      endsAt: NOW + 90_000,
      durationMs: 90_000,
    });
  });

  it("caps the length", () => {
    expect(startRest(3600, NOW).durationMs).toBe(MAX_REST_SECONDS * 1000);
  });
});

describe("remaining time", () => {
  const timer = startRest(90, NOW);

  it("is worked out from the clock, so a sleeping tab catches up", () => {
    expect(getRemainingSeconds(timer, NOW)).toBe(90);
    expect(getRemainingSeconds(timer, NOW + 60_000)).toBe(30);
    expect(getRemainingSeconds(timer, NOW + 200_000)).toBe(0);
  });

  it("rounds up, so the last second still shows 0:01", () => {
    expect(getRemainingSeconds(timer, NOW + 89_001)).toBe(1);
    expect(getRemainingSeconds(timer, NOW + 90_000)).toBe(0);
  });

  it("drains the progress share from 1 to 0", () => {
    expect(getRemainingShare(timer, NOW)).toBe(1);
    expect(getRemainingShare(timer, NOW + 45_000)).toBe(0.5);
    expect(getRemainingShare(timer, NOW + 120_000)).toBe(0);
  });

  it("is over at the end time and stale a while after", () => {
    expect(isOver(timer, NOW + 89_999)).toBe(false);
    expect(isOver(timer, NOW + 90_000)).toBe(true);
    expect(isStale(timer, NOW + 90_000 + STALE_AFTER_MS)).toBe(false);
    expect(isStale(timer, NOW + 90_001 + STALE_AFTER_MS)).toBe(true);
  });
});

describe("adjustRest", () => {
  const timer = startRest(90, NOW);

  it("adds time to the end and the bar's length", () => {
    expect(adjustRest(timer, 15, NOW + 30_000)).toEqual({
      endsAt: NOW + 105_000,
      durationMs: 105_000,
    });
  });

  it("takes time off", () => {
    const shorter = adjustRest(timer, -15, NOW + 30_000);
    expect(shorter).toEqual({ endsAt: NOW + 75_000, durationMs: 75_000 });
    // Elapsed part keeps its share of the bar
    expect(shorter && getRemainingShare(shorter, NOW + 30_000)).toBeCloseTo(
      0.6,
    );
  });

  it("ends the rest when there's nothing left", () => {
    expect(adjustRest(timer, -15, NOW + 80_000)).toBeNull();
    expect(adjustRest(timer, -15, NOW + 75_000)).toBeNull();
  });

  it("can't push past the cap", () => {
    const long = startRest(MAX_REST_SECONDS, NOW);
    expect(adjustRest(long, 15, NOW)?.endsAt).toBe(
      NOW + MAX_REST_SECONDS * 1000,
    );
  });
});

describe("parseRestTimer", () => {
  it("reads back what was stored", () => {
    const timer = startRest(60, NOW);
    expect(parseRestTimer(JSON.stringify(timer))).toEqual(timer);
  });

  it("ignores missing or broken values", () => {
    expect(parseRestTimer(null)).toBeNull();
    expect(parseRestTimer("{")).toBeNull();
    expect(parseRestTimer("null")).toBeNull();
    expect(parseRestTimer('{"endsAt":"soon","durationMs":1}')).toBeNull();
    expect(parseRestTimer('{"endsAt":1}')).toBeNull();
  });
});

describe("countLiftedSets", () => {
  const exercise = (
    sets: { done?: boolean; weightKg?: string; reps?: string }[],
    cardio = false,
  ): DraftExercise => ({
    ...createDraftExercise("e", cardio),
    sets: sets.map((s, i) => ({
      id: String(i),
      weightKg: s.weightKg ?? "",
      reps: s.reps ?? "",
      duration: "5",
      distanceKm: "",
      done: s.done,
    })),
  });

  it("counts ticked strength sets with something logged", () => {
    expect(
      countLiftedSets([
        exercise([
          { done: true, weightKg: "100", reps: "5" },
          { done: true, reps: "8" },
          { done: false, weightKg: "100", reps: "5" },
          { done: true },
        ]),
        exercise([{ done: true, weightKg: "60", reps: "10" }]),
      ]),
    ).toBe(3);
  });

  it("leaves cardio out, it doesn't need a rest timer", () => {
    expect(countLiftedSets([exercise([{ done: true }], true)])).toBe(0);
  });
});
