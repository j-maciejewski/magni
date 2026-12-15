"use client";

import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";

import { Button, Input, Label, Textarea } from "@/components/ui";
import { isCardio } from "@/constants";
import { toDateTimeLocal } from "@/lib/utils";
import {
  createDraftExercise,
  type DraftExercise,
  type WorkoutDraft,
} from "@/lib/workoutDraft";
import { api } from "@/trpc/react";

import { ExercisePicker } from "./ExercisePicker";
import { SortableList } from "./SortableList";
import { FocusPicker, NextSuggestions } from "./WorkoutCoach";
import { WorkoutExerciseCard } from "./WorkoutExerciseCard";

/** Null-tolerant so both `setDraft` and a `useState` setter fit */
type DraftUpdater = (current: WorkoutDraft | null) => WorkoutDraft | null;

interface WorkoutEditorProps {
  value: WorkoutDraft;
  /** Always called with an updater, so callbacks never hold a stale draft */
  onChange: (update: DraftUpdater) => void;
  /** Focus and next-exercise suggestions, for the workout in progress */
  coach?: boolean;
}

/** Shared by the active workout and editing a past one from history */
export function WorkoutEditor({
  value,
  onChange,
  coach = false,
}: WorkoutEditorProps) {
  const t = useTranslations("editor");
  const [pickerOpen, setPickerOpen] = useState(false);

  // The parent may pass a new onChange on every render; reading it through a
  // ref keeps the callbacks below stable, so memoised cards can skip renders
  const onChangeRef = useRef(onChange);
  useLayoutEffect(() => {
    onChangeRef.current = onChange;
  });
  const update = useCallback(
    (updater: (draft: WorkoutDraft) => WorkoutDraft) =>
      onChangeRef.current((current) => current && updater(current)),
    [],
  );
  const replace = useCallback(
    (next: WorkoutDraft) => update(() => next),
    [update],
  );
  const updateExercise = useCallback(
    (id: string, updater: (exercise: DraftExercise) => DraftExercise) =>
      update((draft) => ({
        ...draft,
        exercises: draft.exercises.map((e) => (e.id === id ? updater(e) : e)),
      })),
    [update],
  );
  const removeExercise = useCallback(
    (id: string) =>
      update((draft) => ({
        ...draft,
        exercises: draft.exercises.filter((e) => e.id !== id),
      })),
    [update],
  );

  const { data: exercises } = api.exercise.list.useQuery();
  // Keyed by the ids themselves: typing a set changes value.exercises, but
  // must not rebuild the list or the lastPerformance query input
  const exerciseIdsKey = [
    ...new Set(value.exercises.map((e) => e.exerciseId)),
  ].join(",");
  const exerciseIds = useMemo(
    () => (exerciseIdsKey ? exerciseIdsKey.split(",") : []),
    [exerciseIdsKey],
  );
  const { data: lastPerformance } = api.workout.lastPerformance.useQuery(
    { exerciseIds, excludeWorkoutId: value.id },
    {
      enabled: exerciseIds.length > 0,
      placeholderData: (previous) => previous,
    },
  );

  // Archived exercises are missing from the list but can still be in old workouts
  const missingIds = useMemo(
    () =>
      exercises
        ? exerciseIds.filter((id) => !exercises.some((e) => e.id === id))
        : [],
    [exercises, exerciseIds],
  );
  const { data: archived } = api.exercise.byIds.useQuery(
    { ids: missingIds },
    { enabled: missingIds.length > 0 },
  );

  const findExercise = (id: string) =>
    exercises?.find((e) => e.id === id) ?? archived?.find((e) => e.id === id);

  const addExercise = (exerciseId: string) => {
    const exercise = findExercise(exerciseId);
    const cardio = !!exercise && isCardio(exercise.muscleGroup);

    update((draft) => ({
      ...draft,
      exercises: [...draft.exercises, createDraftExercise(exerciseId, cardio)],
    }));
    setPickerOpen(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2">
        <Label htmlFor="workout-started-at" className="text-muted-foreground">
          {t("started")}
        </Label>
        <Input
          id="workout-started-at"
          type="datetime-local"
          value={toDateTimeLocal(new Date(value.startedAt))}
          max={toDateTimeLocal(new Date())}
          onChange={(event) => {
            const date = new Date(event.target.value);
            if (!Number.isNaN(date.getTime())) {
              const startedAt = date.toISOString();
              update((draft) => ({ ...draft, startedAt }));
            }
          }}
          className="h-9"
        />
      </div>

      {coach && <FocusPicker value={value} onChange={replace} />}

      <SortableList
        items={value.exercises}
        onReorder={(items) =>
          update((draft) => ({ ...draft, exercises: items }))
        }
        className="flex flex-col gap-3"
        renderItem={(item, _, handle) => (
          <WorkoutExerciseCard
            value={item}
            handle={handle}
            exercise={findExercise(item.exerciseId)}
            last={lastPerformance?.[item.exerciseId]}
            onChange={updateExercise}
            onRemove={removeExercise}
          />
        )}
      />

      {coach && (
        <NextSuggestions
          value={value}
          exercises={exercises}
          findExercise={findExercise}
          onAdd={addExercise}
        />
      )}

      <ExercisePicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onPick={addExercise}
        selectedIds={exerciseIds}
      >
        <Button
          variant="outline"
          size="lg"
          className="text-primary hover:text-primary h-14 w-full rounded-xl border-2 border-dashed"
        >
          <PlusIcon />
          {t("addExercise")}
        </Button>
      </ExercisePicker>

      <Textarea
        aria-label={t("noteLabel")}
        rows={2}
        value={value.note}
        onChange={(event) => {
          const note = event.target.value;
          update((draft) => ({ ...draft, note }));
        }}
        placeholder={t("notePlaceholder")}
      />
    </div>
  );
}
