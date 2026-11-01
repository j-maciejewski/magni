/** Past three overlaid lines stop being readable (and colour-safe) */
export const MAX_COMPARED_EXERCISES = 3;

/** Colour slots, validated as a set on the dark card surface */
export const SERIES_COLORS = ["#00a99a", "#d95926", "#9085e9"] as const;

export const RANGES = [
  { key: "1m", label: "1M", months: 1 },
  { key: "3m", label: "3M", months: 3 },
  { key: "1y", label: "1Y", months: 12 },
  { key: "all", label: "All", months: null },
] as const;
export type RangeKey = (typeof RANGES)[number]["key"];

export const STRENGTH_METRICS = [
  "e1rm",
  "topSet",
  "volume",
  "maxReps",
] as const;
export const CARDIO_METRICS = ["duration", "distance"] as const;
export type Metric =
  | (typeof STRENGTH_METRICS)[number]
  | (typeof CARDIO_METRICS)[number];

export const METRIC_LABELS: Record<Metric, string> = {
  e1rm: "Est. 1RM",
  topSet: "Top set",
  volume: "Volume",
  maxReps: "Max reps",
  duration: "Time",
  distance: "Distance",
};

export const METRIC_UNITS: Record<Metric, "kg" | "reps" | "min" | "km"> = {
  e1rm: "kg",
  topSet: "kg",
  volume: "kg",
  maxReps: "reps",
  duration: "min",
  distance: "km",
};

export const METRIC_DESCRIPTIONS: Record<Metric, string> = {
  e1rm: "Best set as an estimated one-rep max (Epley), so 100 kg × 5 and 110 kg × 2 compare fairly.",
  topSet: "Heaviest weight lifted in the session.",
  volume: "Weight × reps, summed over every set.",
  maxReps: "Most reps in a single set.",
  duration: "Total time, summed over every set.",
  distance: "Total distance, summed over every set.",
};

/** Epley; a single rep is the max itself */
export const estimateOneRepMax = (weightKg: number, reps: number) =>
  reps === 1 ? weightKg : weightKg * (1 + reps / 30);

export type SessionPoint = { workoutId: string; date: Date } & Record<
  Metric,
  number
>;

/** One point per workout from that workout's sets of a single exercise */
export function summarizeSession(
  workoutId: string,
  date: Date,
  sets: {
    weightKg: number;
    reps: number;
    durationSeconds: number | null;
    distanceKm: number | null;
  }[],
): SessionPoint {
  return {
    workoutId,
    date,
    e1rm: Math.max(...sets.map((s) => estimateOneRepMax(s.weightKg, s.reps))),
    topSet: Math.max(...sets.map((s) => s.weightKg)),
    volume: sets.reduce((sum, s) => sum + s.weightKg * s.reps, 0),
    maxReps: Math.max(...sets.map((s) => s.reps)),
    duration: sets.reduce((sum, s) => sum + (s.durationSeconds ?? 0), 0) / 60,
    distance: sets.reduce((sum, s) => sum + (s.distanceKm ?? 0), 0),
  };
}
