import { useMemo, useState } from "react";

import { MUSCLE_GROUPS, type MuscleGroup } from "@/constants";
import type { RouterOutputs } from "@/trpc/react";

type Exercise = RouterOutputs["exercise"]["list"][number];

/** Search and muscle-group filter shared by the library and the picker */
export function useExerciseFilter(exercises: Exercise[] | undefined) {
  const [query, setQuery] = useState("");
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | null>(null);

  const muscleGroups = useMemo(
    () =>
      MUSCLE_GROUPS.filter((group) =>
        exercises?.some((exercise) => exercise.muscleGroup === group),
      ),
    [exercises],
  );

  const filtered = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);

    return (exercises ?? []).filter(
      (exercise) =>
        (!muscleGroup || exercise.muscleGroup === muscleGroup) &&
        words.every((word) => exercise.name.toLowerCase().includes(word)),
    );
  }, [exercises, query, muscleGroup]);

  return {
    filtered,
    filterProps: {
      query,
      onQueryChange: setQuery,
      muscleGroup,
      onMuscleGroupChange: setMuscleGroup,
      muscleGroups,
    },
  };
}
