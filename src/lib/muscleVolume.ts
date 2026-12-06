import { isCardio, type MuscleGroup } from "@/constants";

/** Groups that have a place on the body map and a weekly set target */
export const TRAINED_GROUPS = [
  "chest",
  "back",
  "shoulders",
  "biceps",
  "triceps",
  "forearms",
  "core",
  "quads",
  "hamstrings",
  "glutes",
  "calves",
] as const satisfies readonly MuscleGroup[];
export type TrainedGroup = (typeof TRAINED_GROUPS)[number];

const isTrained = (group: MuscleGroup): group is TrainedGroup =>
  (TRAINED_GROUPS as readonly MuscleGroup[]).includes(group);

/** A helper muscle gets half a set, the usual "fractional sets" convention */
export const SECONDARY_SET_WEIGHT = 0.5;

/**
 * Weekly hard sets that build muscle for most lifters. Below the low end
 * mostly maintains; past the high end recovery usually suffers.
 */
export const WEEKLY_SET_TARGET = { low: 10, high: 20 } as const;

export type VolumeLevel = 0 | 1 | 2 | 3 | 4;

/** 0 none, 1 some, 2 maintenance, 3 in the target range, 4 above it */
export const volumeLevel = (sets: number): VolumeLevel =>
  sets <= 0
    ? 0
    : sets < 5
      ? 1
      : sets < WEEKLY_SET_TARGET.low
        ? 2
        : sets <= WEEKLY_SET_TARGET.high
          ? 3
          : 4;

interface ExerciseSets {
  muscleGroup: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  sets: number;
}

/** Cardio is time, not sets, so it never counts */
export function countMuscleSets(rows: ExerciseSets[]) {
  const totals: Partial<Record<TrainedGroup, number>> = {};
  const add = (group: MuscleGroup, sets: number) => {
    if (isTrained(group)) totals[group] = (totals[group] ?? 0) + sets;
  };

  for (const { muscleGroup, secondaryMuscles, sets } of rows) {
    if (isCardio(muscleGroup)) continue;
    add(muscleGroup, sets);
    for (const group of new Set(secondaryMuscles))
      if (group !== muscleGroup) add(group, sets * SECONDARY_SET_WEIGHT);
  }

  return totals;
}

/** Monday 00:00 local time of the week `offset` weeks from this one */
export function weekStart(offset: number, now = new Date()) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + offset * 7);
  return date;
}
