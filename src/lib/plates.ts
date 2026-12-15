/** Standard metric change plates, heaviest first */
export const STANDARD_PLATES_KG = [25, 20, 15, 10, 5, 2.5, 1.25] as const;

/** Common barbells: men's and women's Olympic, and a technique bar */
export const BAR_WEIGHTS_KG = [20, 15, 10] as const;

export const DEFAULT_BAR_KG = 20;

/** The heaviest target the calculator accepts, well past any world record */
export const MAX_TARGET_KG = 600;

/** One side of the bar: plates heaviest first, as they go on */
export interface BarLoad {
  perSide: number[];
  totalKg: number;
}

export type PlateResult =
  | ({ status: "exact" } & BarLoad)
  /** No plate combination hits the target; the nearest loads either side */
  | { status: "inexact"; lighter: BarLoad; heavier: BarLoad | null }
  /** The empty bar already weighs more than the target */
  | { status: "belowBar" };

/**
 * Weights are worked in hundredths of a kilo so 1.25 kg plates add up
 * exactly; 0.1 + 0.2 style float drift never reaches the comparison.
 */
const toUnits = (kg: number) => Math.round(kg * 100);
const toKg = (units: number) => units / 100;

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/**
 * Plates per side for a target total. Loads the way a lifter would, biggest
 * plate first, and falls back to an exhaustive search when that greedy fill
 * misses but another combination fits, e.g. 30 kg a side from 20s and 15s.
 * There's no limit on how many of each plate are available.
 */
export function calculatePlates({
  targetKg,
  barKg,
  platesKg = STANDARD_PLATES_KG,
}: {
  targetKg: number;
  barKg: number;
  platesKg?: readonly number[];
}): PlateResult {
  const target = toUnits(targetKg);
  const bar = toUnits(barKg);
  if (target < bar) return { status: "belowBar" };

  const plates = [...new Set(platesKg.map(toUnits))]
    .filter((plate) => plate > 0)
    .sort((a, b) => b - a);
  const load = (perSide: number[]): BarLoad => ({
    perSide: perSide.map(toKg),
    totalKg: toKg(bar + 2 * perSide.reduce((sum, plate) => sum + plate, 0)),
  });

  // An odd hundredth can't split evenly across two sides
  const exactSide = (target - bar) % 2 === 0 ? (target - bar) / 2 : null;

  if (exactSide !== null) {
    const greedy = greedyFill(exactSide, plates);
    if (greedy) return { status: "exact", ...load(greedy) };
  }

  const reachable = searchLoads(Math.floor((target - bar) / 2), plates);

  if (exactSide !== null && reachable.exact) {
    return { status: "exact", ...load(reachable.exact) };
  }

  return {
    status: "inexact",
    lighter: load(reachable.lighter),
    heavier: reachable.heavier && load(reachable.heavier),
  };
}

function greedyFill(side: number, plates: number[]) {
  const perSide: number[] = [];
  let left = side;

  for (const plate of plates) {
    while (left >= plate) {
      perSide.push(plate);
      left -= plate;
    }
  }

  return left === 0 ? perSide : null;
}

/**
 * Fewest-plates combination for every reachable weight up to one plate past
 * `side`, as a coin-change table scaled down by the plates' common divisor.
 */
function searchLoads(side: number, plates: number[]) {
  if (plates.length === 0) return { exact: null, lighter: [], heavier: null };

  const step = plates.reduce(gcd);
  const scaled = plates.map((plate) => plate / step);
  const limit = Math.floor(side / step) + Math.max(...scaled);
  const count = new Array<number>(limit + 1).fill(Number.POSITIVE_INFINITY);
  const last = new Array<number>(limit + 1).fill(0);
  count[0] = 0;
  const countAt = (weight: number) => count[weight] ?? Number.POSITIVE_INFINITY;

  for (let weight = 1; weight <= limit; weight++) {
    // Heaviest first, so ties keep the bigger plate like the greedy fill
    for (const plate of scaled) {
      if (plate <= weight && countAt(weight - plate) + 1 < countAt(weight)) {
        count[weight] = countAt(weight - plate) + 1;
        last[weight] = plate;
      }
    }
  }

  const build = (weight: number) => {
    const perSide: number[] = [];
    for (let left = weight; left > 0; ) {
      const plate = last[left];
      if (!plate) break;
      perSide.push(plate * step);
      left -= plate;
    }
    return perSide.sort((a, b) => b - a);
  };

  let below = Math.floor(side / step);
  while (countAt(below) === Number.POSITIVE_INFINITY) below--;
  let above = below + 1;
  while (above <= limit && countAt(above) === Number.POSITIVE_INFINITY) {
    above++;
  }

  return {
    exact: below * step === side ? build(below) : null,
    lighter: build(below),
    heavier: above <= limit ? build(above) : null,
  };
}
