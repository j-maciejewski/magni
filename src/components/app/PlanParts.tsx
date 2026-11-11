"use client";

import { RefreshCwIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui";
import { Path } from "@/config";
import { MUSCLE_GROUPS } from "@/constants";
import { useErrorMessage, useExerciseText } from "@/hooks";
import {
  buildDay,
  EQUIPMENT_SETUPS,
  type EquipmentSetup,
  nextOption,
  type PlanDay,
  type PlannedExercise,
} from "@/lib/planTemplates";
import { cn } from "@/lib/utils";
import { api, type RouterOutputs } from "@/trpc/react";

type Library = RouterOutputs["exercise"]["list"];

export const SETUPS = Object.keys(EQUIPMENT_SETUPS) as EquipmentSetup[];

export interface BuiltDay {
  day: PlanDay;
  exercises: PlannedExercise[];
}

/**
 * Each distinct day of the schedule filled from the library, with swapped
 * exercise ids keyed by `${setup}:${slot key}`
 */
export function buildPlan(
  schedule: PlanDay[],
  library: Library,
  setup: EquipmentSetup,
  swaps: Record<string, string> = {},
): BuiltDay[] {
  return [...new Set(schedule)].map((day) => ({
    day,
    exercises: buildDay(day, library, setup).map((e) => ({
      ...e,
      exerciseId: swaps[`${setup}:${e.key}`] ?? e.exerciseId,
    })),
  }));
}

/** Saves each day as a routine named after it, then goes to Workout */
export function useSavePlan() {
  const t = useTranslations("plan");
  const errorMessage = useErrorMessage();
  const router = useRouter();
  const utils = api.useUtils();
  const save = api.routine.save.useMutation();
  const [saving, setSaving] = useState(false);

  const savePlan = async (plan: BuiltDay[]) => {
    setSaving(true);
    try {
      for (const { day, exercises } of plan) {
        await save.mutateAsync({
          id: crypto.randomUUID(),
          name: t(`dayNames.${day}`),
          exercises: exercises.map((e) => ({
            id: crypto.randomUUID(),
            exerciseId: e.exerciseId,
            setCount: e.setCount,
          })),
        });
      }
      toast.success(t("saved", { count: plan.length }));
      router.push(Path.WORKOUT);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      void utils.routine.invalidate();
      setSaving(false);
    }
  };

  return [savePlan, saving] as const;
}

/** One training day with its exercises, optionally swappable */
export function PlanDayCard({
  day,
  exercises,
  schedule,
  library,
  onSwap,
}: BuiltDay & {
  schedule: PlanDay[];
  library: Library;
  onSwap?: (key: string, exerciseId: string) => void;
}) {
  const t = useTranslations("plan");
  const tAll = useTranslations();
  const exerciseText = useExerciseText();
  const totalSets = exercises.reduce((sum, e) => sum + e.setCount, 0);

  return (
    <section className="bg-card rounded-2xl border">
      <header className="flex items-baseline justify-between gap-3 border-b px-4 py-3">
        <h3 className="font-semibold">{t(`dayNames.${day}`)}</h3>
        <span className="text-muted-foreground text-right text-xs">
          {t("dayNumber", {
            numbers: schedule
              .flatMap((d, i) => (d === day ? [i + 1] : []))
              .join(", "),
          })}
          {" · "}
          {tAll("routines.sets", { count: totalSets })}
        </span>
      </header>
      <ul className="divide-y">
        {exercises.map((item) => {
          const exercise = library.find((e) => e.id === item.exerciseId);
          const name = exercise
            ? exerciseText.name(exercise)
            : tAll("exerciseCard.unknown");
          const next = onSwap && nextOption(exercises, item.key);

          return (
            <li
              key={item.key}
              className={cn(
                "flex min-h-14 items-center gap-2 py-2 pl-4",
                onSwap ? "pr-2" : "pr-4",
              )}
            >
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">{name}</span>
                <span className="text-muted-foreground text-xs">
                  {exercise &&
                    `${tAll(`muscleGroups.${exercise.muscleGroup}`)} · `}
                  {tAll("routines.sets", { count: item.setCount })}
                </span>
              </div>
              {onSwap && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("swap", { name })}
                  title={next ? undefined : t("noAlternative")}
                  disabled={!next}
                  onClick={() => next && onSwap(item.key, next)}
                >
                  <RefreshCwIcon />
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Working sets per muscle group over the week, repeated days counted */
export function WeeklySets({
  plan,
  schedule,
  library,
}: {
  plan: BuiltDay[];
  schedule: PlanDay[];
  library: Library;
}) {
  const t = useTranslations("plan");
  const tAll = useTranslations();
  const totals = new Map<string, number>();

  for (const day of schedule) {
    for (const item of plan.find((p) => p.day === day)?.exercises ?? []) {
      const group = library.find((e) => e.id === item.exerciseId)?.muscleGroup;
      if (group) totals.set(group, (totals.get(group) ?? 0) + item.setCount);
    }
  }

  const rows = MUSCLE_GROUPS.filter((g) => totals.has(g))
    .map((group) => ({ group, sets: totals.get(group)! }))
    .sort((a, b) => b.sets - a.sets);
  const max = Math.max(...rows.map((r) => r.sets), 1);

  return (
    <Field label={t("weeklySets")}>
      <ul className="bg-card flex flex-col gap-2 rounded-2xl border p-4">
        {rows.map(({ group, sets }) => (
          <li key={group} className="flex items-center gap-3 text-sm">
            <span className="w-24 shrink-0 truncate">
              {tAll(`muscleGroups.${group}`)}
            </span>
            <span className="bg-accent h-2 flex-1 overflow-hidden rounded-full">
              <span
                className="bg-primary block h-full rounded-full"
                style={{ width: `${(sets / max) * 100}%` }}
              />
            </span>
            <span className="text-muted-foreground w-6 text-right tabular-nums">
              {sets}
            </span>
          </li>
        ))}
      </ul>
    </Field>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-muted-foreground text-sm font-medium">{label}</h2>
      {children}
    </div>
  );
}

export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; ariaLabel?: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="bg-card flex gap-1 rounded-xl border p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          aria-label={option.ariaLabel}
          onClick={() => onChange(option.value)}
          className={cn(
            "min-h-10 flex-1 rounded-lg px-2 text-sm font-medium transition-colors",
            option.value === value
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground active:bg-accent",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
