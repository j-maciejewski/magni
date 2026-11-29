"use client";

import { CheckIcon, RefreshCwIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";

import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui";
import { Path } from "@/config";
import { MUSCLE_GROUPS } from "@/constants";
import { useErrorMessage, useExerciseText } from "@/hooks";
import { INTL_LOCALES } from "@/i18n/config";
import {
  buildDay,
  EQUIPMENT_SETUPS,
  type EquipmentSetup,
  type PlanDay,
  type PlannedExercise,
  replacementsFor,
  summarizeWeek,
  type WeekSets,
} from "@/lib/planTemplates";
import { cn } from "@/lib/utils";
import { api, type RouterOutputs } from "@/trpc/react";

import { ExerciseImage } from "./ExerciseImage";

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
  setup,
  onSwap,
}: BuiltDay & {
  schedule: PlanDay[];
  library: Library;
  setup: EquipmentSetup;
  onSwap?: (key: string, exerciseId: string) => void;
}) {
  const t = useTranslations("plan");
  const tAll = useTranslations();
  const exerciseText = useExerciseText();
  const [replacing, setReplacing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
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
                  onClick={() => {
                    setReplacing(item.key);
                    setOpen(true);
                  }}
                >
                  <RefreshCwIcon />
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {onSwap && (
        <ReplaceSheet
          open={open}
          onOpenChange={setOpen}
          day={exercises}
          exerciseKey={replacing}
          library={library}
          setup={setup}
          onPick={(exerciseId) => {
            if (replacing) onSwap(replacing, exerciseId);
            setOpen(false);
          }}
        />
      )}
    </section>
  );
}

/** Picks a replacement from the slot's alternatives or the same muscle group */
function ReplaceSheet({
  open,
  onOpenChange,
  day,
  exerciseKey,
  library,
  setup,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  day: PlannedExercise[];
  exerciseKey: string | null;
  library: Library;
  setup: EquipmentSetup;
  onPick: (exerciseId: string) => void;
}) {
  const t = useTranslations("plan");
  const tAll = useTranslations();
  const exerciseText = useExerciseText();
  const locale = useLocale();

  const item = day.find((e) => e.key === exerciseKey);
  const current = library.find((e) => e.id === item?.exerciseId);
  const { suggested, sameGroup } = exerciseKey
    ? replacementsFor(day, exerciseKey, library, setup)
    : { suggested: [], sameGroup: [] };
  const collator = new Intl.Collator(INTL_LOCALES[locale]);
  const sortedGroup = sameGroup
    .map((option) => ({ ...option, name: exerciseText.name(option.exercise) }))
    .sort((a, b) => collator.compare(a.name, b.name));

  const sections = [
    { title: t("replace.suggested"), options: suggested },
    {
      title: current
        ? t("replace.sameGroup", {
            group: tAll(`muscleGroups.${current.muscleGroup}`),
          })
        : "",
      options: sortedGroup,
    },
  ].filter((section) => section.options.length > 0);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="flex max-h-[85dvh] flex-col gap-0">
        <SheetHeader>
          <SheetTitle>
            {t("replace.title", {
              name: current
                ? exerciseText.name(current)
                : tAll("exerciseCard.unknown"),
            })}
          </SheetTitle>
          <SheetDescription>{t("replace.hint")}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto border-t">
          {sections.map((section) => (
            <section key={section.title}>
              <h4 className="bg-popover text-muted-foreground sticky top-0 px-4 py-2 text-xs font-medium">
                {section.title}
              </h4>
              <ul className="divide-y">
                {section.options.map(({ exercise, inDay }) => {
                  const isCurrent = exercise.id === current?.id;

                  return (
                    <li key={exercise.id}>
                      <button
                        type="button"
                        disabled={inDay}
                        aria-current={isCurrent || undefined}
                        onClick={() => onPick(exercise.id)}
                        className="active:bg-accent flex w-full items-center gap-3 px-4 py-3 text-left disabled:opacity-50"
                      >
                        <ExerciseImage
                          exercise={exercise}
                          className="size-10"
                        />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate font-medium">
                            {exerciseText.name(exercise)}
                          </span>
                          <span className="text-muted-foreground text-xs">
                            {isCurrent
                              ? t("replace.current")
                              : inDay
                                ? t("replace.inDay")
                                : tAll(`equipment.${exercise.equipment}`)}
                          </span>
                        </div>
                        {isCurrent && (
                          <CheckIcon className="text-primary size-4" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </SheetContent>
    </Sheet>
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

/** The built week's set counts per session, repeated days included */
export const builtWeek = (plan: BuiltDay[], schedule: PlanDay[]): WeekSets =>
  schedule.map(
    (day) =>
      plan.find((p) => p.day === day)?.exercises.map((e) => e.setCount) ?? [],
  );

/** Exercises and sets a session and a week, on one wrapping line */
export function PlanSummary({
  week,
  className,
}: {
  week: WeekSets;
  className?: string;
}) {
  const t = useTranslations("plan.summary");
  const summary = summarizeWeek(week);
  const items = [
    summary.minExercises === summary.maxExercises
      ? t("exercises", { min: summary.minExercises })
      : t("exerciseRange", {
          min: summary.minExercises,
          max: summary.maxExercises,
        }),
    t("setsPerSession", { count: summary.setsPerSession }),
    t("setsPerWeek", { count: summary.setsPerWeek }),
  ];

  return (
    <ul
      className={cn(
        "text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs",
        className,
      )}
    >
      {items.map((item) => (
        <li key={item} className="tabular-nums">
          {item}
        </li>
      ))}
    </ul>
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
