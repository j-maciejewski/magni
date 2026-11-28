"use client";

import { LightbulbIcon, PlusIcon, TargetIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { MUSCLE_GROUPS, type MuscleGroup } from "@/constants";
import { useExerciseText, useSettings } from "@/hooks";
import { suggestNext } from "@/lib/suggestions";
import { cn } from "@/lib/utils";
import type { WorkoutDraft } from "@/lib/workoutDraft";
import { api, type RouterOutputs } from "@/trpc/react";

type Exercise = RouterOutputs["exercise"]["list"][number];

const FOCUS_GROUPS = MUSCLE_GROUPS.filter((g) => g !== "full_body");

/** Optional muscle groups planned for this workout */
export function FocusPicker({
  value,
  onChange,
}: {
  value: WorkoutDraft;
  onChange: (value: WorkoutDraft) => void;
}) {
  const t = useTranslations();
  const [settings] = useSettings();
  if (!settings.focusSuggestions) return null;

  const focus = value.focus ?? [];
  const toggle = (group: MuscleGroup) =>
    onChange({
      ...value,
      focus: focus.includes(group)
        ? focus.filter((g) => g !== group)
        : [...focus, group],
    });

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-muted-foreground mb-2 flex items-center gap-1.5 text-sm font-medium">
        <TargetIcon className="size-4" />
        {t("coach.focusLabel")}
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {FOCUS_GROUPS.map((group) => {
          const selected = focus.includes(group);
          return (
            <button
              key={group}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(group)}
              className={cn(
                "min-h-9 rounded-full border px-3 text-sm transition-colors",
                selected
                  ? "bg-primary text-primary-foreground border-primary"
                  : "text-muted-foreground active:bg-accent",
              )}
            >
              {t(`muscleGroups.${group}`)}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Next exercises for the focus, or a nudge after a muscle-group streak */
export function NextSuggestions({
  value,
  exercises,
  findExercise,
  onAdd,
}: {
  value: WorkoutDraft;
  exercises: Exercise[] | undefined;
  findExercise: (id: string) => Exercise | undefined;
  onAdd: (exerciseId: string) => void;
}) {
  const t = useTranslations();
  const exerciseText = useExerciseText();
  const [settings] = useSettings();
  const enabled = settings.focusSuggestions || settings.muscleBreakHints;
  const { data: usage } = api.workout.exerciseUsage.useQuery(undefined, {
    enabled,
  });

  if (!enabled || !exercises) return null;

  const groups = value.exercises.flatMap((e) => {
    const group = findExercise(e.exerciseId)?.muscleGroup;
    return group ? [group] : [];
  });
  const { streak, exerciseIds } = suggestNext({
    groups,
    usedIds: value.exercises.map((e) => e.exerciseId),
    focus: value.focus ?? [],
    library: exercises,
    usage: usage ?? {},
    focusOn: settings.focusSuggestions,
    breakOn: settings.muscleBreakHints,
  });

  if (!streak && exerciseIds.length === 0) return null;

  return (
    <section
      aria-live="polite"
      className={cn(
        "flex flex-col gap-2 rounded-2xl border p-3",
        streak ? "border-primary/40 bg-primary/5" : "bg-card",
      )}
    >
      <h2 className="flex items-start gap-2 px-1 text-sm">
        <LightbulbIcon className="text-primary mt-0.5 size-4 shrink-0" />
        {streak ? (
          <span>
            {t("coach.breakHint", {
              count: streak.length,
              group: t(`muscleGroups.${streak.group}`),
            })}
          </span>
        ) : (
          <span className="font-medium">{t("coach.suggestedNext")}</span>
        )}
      </h2>
      {exerciseIds.length > 0 && (
        <ul className="flex flex-col gap-1">
          {exerciseIds.map((id) => {
            const exercise = findExercise(id);
            if (!exercise) return null;
            const name = exerciseText.name(exercise);

            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onAdd(id)}
                  aria-label={t("coach.add", { name })}
                  className="active:bg-accent flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium">{name}</span>
                    <span className="text-muted-foreground text-xs">
                      {t(`muscleGroups.${exercise.muscleGroup}`)}
                    </span>
                  </span>
                  <PlusIcon className="text-primary size-5 shrink-0" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
