import { useLocale } from "next-intl";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

import { MUSCLE_GROUPS, type MuscleGroup } from "@/constants";
import { INTL_LOCALES } from "@/i18n/config";
import { getExerciseName } from "@/lib/exerciseText";
import type { RouterOutputs } from "@/trpc/react";

type Exercise = RouterOutputs["exercise"]["list"][number];

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** `"all"` is an explicit pick, `null` means nothing has been picked yet */
export type MuscleGroupSelection = MuscleGroup | "all" | null;

const isSelection = (value: string | null): value is MuscleGroupSelection =>
  value === "all" || MUSCLE_GROUPS.includes(value as MuscleGroup);

/**
 * Muscle group kept in sessionStorage under `key`, so it's still selected
 * after opening an exercise and coming back. Without a key it's plain state.
 */
function useMuscleGroup(key: string | undefined) {
  const [local, setLocal] = useState<MuscleGroupSelection>(null);

  const stored = useSyncExternalStore(
    subscribe,
    () => (key ? sessionStorage.getItem(key) : null),
    () => null,
  );

  const setStored = useCallback(
    (group: MuscleGroupSelection) => {
      if (!key) return;
      if (group) sessionStorage.setItem(key, group);
      else sessionStorage.removeItem(key);
      for (const listener of listeners) listener();
    },
    [key],
  );

  return key
    ? ([isSelection(stored) ? stored : null, setStored] as const)
    : ([local, setLocal] as const);
}

/**
 * Search and muscle-group filter shared by the library and the picker.
 * Sorted by the translated name; search also matches the English one, since
 * gym English is common in any language.
 */
export function useExerciseFilter(
  exercises: Exercise[] | undefined,
  { persistKey }: { persistKey?: string } = {},
) {
  const [query, setQuery] = useState("");
  const [muscleGroup, setMuscleGroup] = useMuscleGroup(persistKey);
  const locale = useLocale();

  const sorted = useMemo(() => {
    const collator = new Intl.Collator(INTL_LOCALES[locale]);

    return (exercises ?? [])
      .map((exercise) => {
        const name = getExerciseName(exercise, locale);
        const searchText =
          name === exercise.name ? name : `${name} ${exercise.name}`;
        return { exercise, name, searchText: searchText.toLowerCase() };
      })
      .sort((a, b) => collator.compare(a.name, b.name));
  }, [exercises, locale]);

  const muscleGroups = useMemo(
    () =>
      MUSCLE_GROUPS.filter((group) =>
        exercises?.some((exercise) => exercise.muscleGroup === group),
      ),
    [exercises],
  );

  const counts = useMemo(() => {
    const counts: Partial<Record<MuscleGroup, number>> = {};
    for (const { muscleGroup } of exercises ?? []) {
      counts[muscleGroup] = (counts[muscleGroup] ?? 0) + 1;
    }
    return counts;
  }, [exercises]);

  const filtered = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);

    return sorted
      .filter(
        ({ exercise, searchText }) =>
          (!muscleGroup ||
            muscleGroup === "all" ||
            exercise.muscleGroup === muscleGroup) &&
          words.every((word) => searchText.includes(word)),
      )
      .map(({ exercise }) => exercise);
  }, [sorted, query, muscleGroup]);

  return {
    filtered,
    counts,
    filterProps: {
      query,
      onQueryChange: setQuery,
      muscleGroup,
      onMuscleGroupChange: setMuscleGroup,
      muscleGroups,
    },
  };
}
