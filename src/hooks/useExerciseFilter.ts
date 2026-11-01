import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

import { MUSCLE_GROUPS, type MuscleGroup } from "@/constants";
import type { RouterOutputs } from "@/trpc/react";

type Exercise = RouterOutputs["exercise"]["list"][number];

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const isMuscleGroup = (value: string | null): value is MuscleGroup =>
  MUSCLE_GROUPS.includes(value as MuscleGroup);

/**
 * Muscle group kept in sessionStorage under `key`, so it's still selected
 * after opening an exercise and coming back. Without a key it's plain state.
 */
function useMuscleGroup(key: string | undefined) {
  const [local, setLocal] = useState<MuscleGroup | null>(null);

  const stored = useSyncExternalStore(
    subscribe,
    () => (key ? sessionStorage.getItem(key) : null),
    () => null,
  );

  const setStored = useCallback(
    (group: MuscleGroup | null) => {
      if (!key) return;
      if (group) sessionStorage.setItem(key, group);
      else sessionStorage.removeItem(key);
      for (const listener of listeners) listener();
    },
    [key],
  );

  return key
    ? ([isMuscleGroup(stored) ? stored : null, setStored] as const)
    : ([local, setLocal] as const);
}

/** Search and muscle-group filter shared by the library and the picker */
export function useExerciseFilter(
  exercises: Exercise[] | undefined,
  { persistKey }: { persistKey?: string } = {},
) {
  const [query, setQuery] = useState("");
  const [muscleGroup, setMuscleGroup] = useMuscleGroup(persistKey);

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
