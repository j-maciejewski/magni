"use client";

import {
  CalendarRangeIcon,
  ChevronRightIcon,
  PlayIcon,
  PlusIcon,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui";
import { getRoutinePath, Path } from "@/config";
import { useExerciseText } from "@/hooks";
import {
  createDraft,
  fromRoutine,
  type WorkoutDraft,
} from "@/lib/workoutDraft";
import { api, type RouterOutputs } from "@/trpc/react";

type Routine = RouterOutputs["routine"]["list"][number];

function useExerciseSummary() {
  const exerciseText = useExerciseText();

  return (routine: Routine) =>
    routine.exercises.map((e) => exerciseText.name(e.exercise)).join(", ");
}

/** Saved routines, each opening its editor, with a quick start button */
export function RoutineList({
  onStart,
}: {
  onStart: (draft: WorkoutDraft) => void;
}) {
  const t = useTranslations("routines");
  const summary = useExerciseSummary();
  const { data: routines } = api.routine.list.useQuery();

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h2 className="text-muted-foreground text-sm font-medium">
          {t("heading")}
        </h2>
        <div className="-mr-2 flex">
          <Button asChild variant="ghost" size="sm">
            <Link href={Path.PLANS}>
              <CalendarRangeIcon />
              {t("plan")}
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href={Path.NEW_ROUTINE}>
              <PlusIcon />
              {t("new")}
            </Link>
          </Button>
        </div>
      </div>
      {routines?.length ? (
        <ul className="bg-card divide-y rounded-2xl border">
          {routines.map((routine) => (
            <li key={routine.id} className="flex items-center gap-1 pr-2">
              <Link
                href={getRoutinePath(routine.id)}
                className="active:bg-accent flex min-w-0 flex-1 items-center gap-3 rounded-l-2xl p-4"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate font-medium">{routine.name}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {summary(routine)}
                  </span>
                </div>
                <ChevronRightIcon className="text-muted-foreground size-4" />
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("start", { name: routine.name })}
                onClick={() => onStart(fromRoutine(routine))}
              >
                <PlayIcon />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <Link
          href={Path.NEW_ROUTINE}
          className="text-muted-foreground active:bg-accent rounded-2xl border border-dashed p-4 text-sm"
        >
          {t("empty")}
        </Link>
      )}
    </section>
  );
}

/** Asks whether to start from a saved routine or an empty workout */
export function StartWorkoutSheet({
  open,
  onOpenChange,
  onStart,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStart: (draft: WorkoutDraft) => void;
}) {
  const t = useTranslations("workout");
  const summary = useExerciseSummary();
  const { data: routines } = api.routine.list.useQuery();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="flex max-h-[85dvh] flex-col">
        <SheetHeader>
          <SheetTitle>{t("chooseTitle")}</SheetTitle>
          <SheetDescription>{t("chooseBody")}</SheetDescription>
        </SheetHeader>
        <ul className="flex-1 divide-y overflow-y-auto border-t pb-[env(safe-area-inset-bottom)]">
          {routines?.map((routine) => (
            <li key={routine.id}>
              <button
                type="button"
                onClick={() => onStart(fromRoutine(routine))}
                className="active:bg-accent flex w-full items-center gap-3 px-4 py-3 text-left"
              >
                <PlayIcon className="text-primary size-5 shrink-0 fill-current" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{routine.name}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {summary(routine)}
                  </span>
                </div>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => onStart(createDraft())}
              className="active:bg-accent flex w-full items-center gap-3 px-4 py-3 text-left"
            >
              <PlusIcon className="text-muted-foreground size-5 shrink-0" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium">{t("emptyWorkout")}</span>
                <span className="text-muted-foreground text-xs">
                  {t("emptyWorkoutHint")}
                </span>
              </div>
            </button>
          </li>
        </ul>
      </SheetContent>
    </Sheet>
  );
}
