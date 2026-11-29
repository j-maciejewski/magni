import { isCardio, type MuscleGroup } from "@/constants";

/** Lifted weight × reps over every strength set */
export function getWorkoutVolume(workout: {
  exercises: {
    exercise: { muscleGroup: MuscleGroup };
    sets: { weightKg: number; reps: number }[];
  }[];
}) {
  let volume = 0;

  for (const e of workout.exercises) {
    if (isCardio(e.exercise.muscleGroup)) continue;
    for (const s of e.sets) volume += s.weightKg * s.reps;
  }

  return volume;
}
