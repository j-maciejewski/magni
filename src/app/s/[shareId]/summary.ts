import { isCardio } from "@/constants";
import { getWorkoutVolume } from "@/lib/workoutStats";
import type { SharedWorkout } from "@/server/api/routers/workout";

type SharedExercise = SharedWorkout["exercises"][number];

export type TopLift = {
  id: string;
  exercise: SharedExercise["exercise"];
  hasRecord: boolean;
} & (
  | { kind: "strength"; weightKg: number; reps: number }
  | { kind: "cardio"; durationSeconds: number; distanceKm: number }
);

/** The numbers a share preview has room for, from the public workout view */
export function summarizeSharedWorkout(workout: SharedWorkout, limit = 4) {
  const recordSets = new Set(workout.records.map((r) => r.setId));

  const lifts = workout.exercises
    .filter((e) => e.sets.length > 0)
    .map((e): TopLift => {
      const hasRecord = e.sets.some((s) => recordSets.has(s.id));

      if (isCardio(e.exercise.muscleGroup)) {
        return {
          id: e.id,
          exercise: e.exercise,
          hasRecord,
          kind: "cardio",
          durationSeconds: e.sets.reduce(
            (sum, s) => sum + (s.durationSeconds ?? 0),
            0,
          ),
          distanceKm: e.sets.reduce((sum, s) => sum + (s.distanceKm ?? 0), 0),
        };
      }

      // Top set: heaviest weight, then the most reps at it
      const top = e.sets.reduce((best, s) =>
        s.weightKg > best.weightKg ||
        (s.weightKg === best.weightKg && s.reps > best.reps)
          ? s
          : best,
      );

      return {
        id: e.id,
        exercise: e.exercise,
        hasRecord,
        kind: "strength",
        weightKg: top.weightKg,
        reps: top.reps,
      };
    });

  // PRs lead, then the heaviest lifts; cardio fills any space left
  const rank = (lift: TopLift) =>
    lift.kind === "strength" ? lift.weightKg : Number.NEGATIVE_INFINITY;
  const topLifts = lifts
    .map((lift, index) => ({ lift, index }))
    .sort(
      (a, b) =>
        Number(b.lift.hasRecord) - Number(a.lift.hasRecord) ||
        rank(b.lift) - rank(a.lift) ||
        a.index - b.index,
    )
    .slice(0, limit)
    .map(({ lift }) => lift);

  return {
    volumeKg: Math.round(getWorkoutVolume(workout)),
    sets: workout.exercises.reduce((n, e) => n + e.sets.length, 0),
    exercises: workout.exercises.length,
    // A set can hold several records (e.g. top set and e1RM), count it once
    records: recordSets.size,
    topLifts,
  };
}
