import { describe, expect, it } from "vitest";

import { calculatePlates } from "./plates";

describe("calculatePlates", () => {
  it("loads the biggest plates first", () => {
    expect(calculatePlates({ targetKg: 142.5, barKg: 20 })).toEqual({
      status: "exact",
      perSide: [25, 25, 10, 1.25],
      totalKg: 142.5,
    });
  });

  it("makes up odd weights with change plates", () => {
    expect(calculatePlates({ targetKg: 37.5, barKg: 20 })).toEqual({
      status: "exact",
      perSide: [5, 2.5, 1.25],
      totalKg: 37.5,
    });
  });

  it("returns an empty bar when the target is the bar", () => {
    expect(calculatePlates({ targetKg: 20, barKg: 20 })).toEqual({
      status: "exact",
      perSide: [],
      totalKg: 20,
    });
  });

  it("works with a lighter bar", () => {
    expect(calculatePlates({ targetKg: 45, barKg: 15 })).toMatchObject({
      status: "exact",
      perSide: [15],
    });
  });

  it("flags a target lighter than the bar", () => {
    expect(calculatePlates({ targetKg: 15, barKg: 20 })).toEqual({
      status: "belowBar",
    });
  });

  it("offers the nearest loads when the target can't be hit", () => {
    expect(calculatePlates({ targetKg: 101, barKg: 20 })).toEqual({
      status: "inexact",
      lighter: { perSide: [25, 15], totalKg: 100 },
      heavier: { perSide: [25, 15, 1.25], totalKg: 102.5 },
    });
  });

  it("treats a weight that doesn't split evenly as unreachable", () => {
    // 0.005 kg a side doesn't exist; the empty bar is closest
    expect(calculatePlates({ targetKg: 20.01, barKg: 20 })).toEqual({
      status: "inexact",
      lighter: { perSide: [], totalKg: 20 },
      heavier: { perSide: [1.25], totalKg: 22.5 },
    });
  });

  describe("custom inventories", () => {
    it("finds a fit the greedy fill misses", () => {
      // Greedy takes a 20 and is stuck with 10 left; 15 + 15 fits
      expect(
        calculatePlates({ targetKg: 80, barKg: 20, platesKg: [20, 15] }),
      ).toEqual({ status: "exact", perSide: [15, 15], totalKg: 80 });
    });

    it("prefers the fewest plates, heaviest first", () => {
      expect(
        calculatePlates({ targetKg: 140, barKg: 20, platesKg: [20, 15, 5] }),
      ).toEqual({ status: "exact", perSide: [20, 20, 20], totalKg: 140 });
    });

    it("skips plates that aren't available", () => {
      expect(
        calculatePlates({
          targetKg: 100,
          barKg: 20,
          platesKg: [20, 10, 5, 2.5, 1.25],
        }),
      ).toMatchObject({ status: "exact", perSide: [20, 20] });
    });

    it("ignores duplicate, zero and unsorted plates", () => {
      expect(
        calculatePlates({ targetKg: 60, barKg: 20, platesKg: [5, 0, 15, 5] }),
      ).toMatchObject({ status: "exact", perSide: [15, 5] });
    });

    it("leaves only the bar when there are no plates", () => {
      expect(
        calculatePlates({ targetKg: 60, barKg: 20, platesKg: [] }),
      ).toEqual({
        status: "inexact",
        lighter: { perSide: [], totalKg: 20 },
        heavier: null,
      });
    });

    it("rounds to what the smallest plate allows", () => {
      expect(
        calculatePlates({ targetKg: 47, barKg: 20, platesKg: [10, 5] }),
      ).toEqual({
        status: "inexact",
        lighter: { perSide: [10], totalKg: 40 },
        heavier: { perSide: [10, 5], totalKg: 50 },
      });
    });
  });

  describe("floating point", () => {
    it("reads weights that picked up float noise as the intended kilos", () => {
      // 0.1 * 3 style drift, e.g. from summing or converting typed weights
      expect(
        calculatePlates({ targetKg: 102.50000000000001, barKg: 20 }),
      ).toMatchObject({ status: "exact", totalKg: 102.5 });
      expect(
        calculatePlates({ targetKg: 102.49999999999999, barKg: 20 }),
      ).toMatchObject({ status: "exact", totalKg: 102.5 });
    });

    it("totals many small plates without drift", () => {
      const result = calculatePlates({
        targetKg: 47.5,
        barKg: 20,
        platesKg: [1.25],
      });
      expect(result).toEqual({
        status: "exact",
        perSide: Array(11).fill(1.25),
        totalKg: 47.5,
      });
    });

    it("splits sides that need the smallest change plate", () => {
      expect(calculatePlates({ targetKg: 22.5, barKg: 20 })).toEqual({
        status: "exact",
        perSide: [1.25],
        totalKg: 22.5,
      });
    });
  });
});
