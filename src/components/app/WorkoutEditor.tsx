"use client";

import { PlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { Button, Input, Label, Textarea } from "@/components/ui";
import { isCardio } from "@/constants";
import { toDateTimeLocal } from "@/lib/utils";
import { createDraftExercise, type WorkoutDraft } from "@/lib/workoutDraft";
import { api } from "@/trpc/react";

import { ExercisePicker } from "./ExercisePicker";
import { SortableList } from "./SortableList";
import { FocusPicker, NextSuggestions } from "./WorkoutCoach";
import { WorkoutExerciseCard } from "./WorkoutExerciseCard";

interface WorkoutEditorProps {
  value: WorkoutDraft;
  onChange: (value: WorkoutDraft) => void;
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

  const { data: exercises } = api.exercise.list.useQuery();
  const exerciseIds = useMemo(
    () => [...new Set(value.exercises.map((e) => e.exerciseId))],
    [value.exercises],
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

    onChange({
      ...value,
      exercises: [...value.exercises, createDraftExercise(exerciseId, cardio)],
    });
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
              onChange({ ...value, startedAt: date.toISOString() });
            }
          }}
          className="h-9"
        />
      </div>

      {coach && <FocusPicker value={value} onChange={onChange} />}

      <SortableList
        items={value.exercises}
        onReorder={(items) => onChange({ ...value, exercises: items })}
        className="flex flex-col gap-3"
        renderItem={(item, _, handle) => (
          <WorkoutExerciseCard
            value={item}
            handle={handle}
            exercise={findExercise(item.exerciseId)}
            last={lastPerformance?.[item.exerciseId]}
            onChange={(next) =>
              onChange({
                ...value,
                exercises: value.exercises.map((e) =>
                  e.id === next.id ? next : e,
                ),
              })
            }
            onRemove={() =>
              onChange({
                ...value,
                exercises: value.exercises.filter((e) => e.id !== item.id),
              })
            }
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
          className="text-primary hover:text-primary h-14 w-full rounded-2xl border-2 border-dashed"
        >
          <PlusIcon />
          {t("addExercise")}
        </Button>
      </ExercisePicker>

      <Textarea
        aria-label={t("noteLabel")}
        rows={2}
        value={value.note}
        onChange={(event) => onChange({ ...value, note: event.target.value })}
        placeholder={t("notePlaceholder")}
      />
    </div>
  );
}
