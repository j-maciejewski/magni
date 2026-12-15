"use client";

import {
  BookOpenIcon,
  CheckIcon,
  EllipsisVerticalIcon,
  NotebookTextIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { memo, useState } from "react";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Textarea,
} from "@/components/ui";
import { useExerciseText, useFormat } from "@/hooks";
import type { Format } from "@/lib/format";
import { cn, formatClock } from "@/lib/utils";
import {
  createDraftSet,
  type DraftExercise,
  type DraftSet,
  getSetIssue,
  isBlank,
} from "@/lib/workoutDraft";
import type { RouterOutputs } from "@/trpc/react";

import { ExerciseImage } from "./ExerciseImage";
import { SortableList } from "./SortableList";
import { TutorialCard } from "./TutorialCard";

/** Big stamped-plate numerals, readable at arm's length mid-set */
const setInputClass =
  "font-display h-12 text-center text-xl font-semibold tabular-nums placeholder:font-normal placeholder:text-muted-foreground/60 md:text-xl";

type Exercise = RouterOutputs["exercise"]["list"][number];
type LastPerformance =
  | RouterOutputs["workout"]["lastPerformance"][string]
  | undefined;

interface WorkoutExerciseCardProps {
  value: DraftExercise;
  /** Takes the card's id so one stable callback serves every card */
  onChange: (
    id: string,
    update: (exercise: DraftExercise) => DraftExercise,
  ) => void;
  onRemove: (id: string) => void;
  exercise: Exercise | undefined;
  last: LastPerformance;
  handle: React.ReactNode;
}

/**
 * Memoised: the draft keeps the identity of exercises that didn't change, so
 * a key press in one card re-renders only that card
 */
export const WorkoutExerciseCard = memo(function WorkoutExerciseCard({
  value,
  onChange,
  onRemove,
  exercise,
  last,
  handle,
}: WorkoutExerciseCardProps) {
  const t = useTranslations("exerciseCard");
  const format = useFormat();
  const exerciseText = useExerciseText();
  const [showNote, setShowNote] = useState(!!value.note);
  const [showTutorial, setShowTutorial] = useState(false);
  const cardio = !!value.cardio;
  // Carries are one rep per set, so reps follow the weight instead of an input
  const oneRep = !cardio && !!exercise?.oneRepPerSet;

  const update = (updater: (exercise: DraftExercise) => DraftExercise) =>
    onChange(value.id, updater);

  const updateSet = (id: string, patch: Partial<DraftSet>) =>
    update((e) => ({
      ...e,
      sets: e.sets.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));

  const addSet = () =>
    update((e) => ({ ...e, sets: [...e.sets, createDraftSet(e.sets.at(-1))] }));

  const removeSet = (id: string) =>
    update((e) => ({ ...e, sets: e.sets.filter((s) => s.id !== id) }));

  return (
    <section className="bg-card rounded-xl border">
      <header className="flex items-center gap-2 py-2.5 pr-1.5 pl-1">
        {handle}
        {exercise && <ExerciseImage exercise={exercise} className="size-10" />}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="truncate leading-tight font-semibold">
            {exercise ? exerciseText.name(exercise) : t("unknown")}
          </h2>
          {last && (
            <p className="text-muted-foreground truncate text-xs">
              <span className="text-foreground/80">
                {format.date(last.startedAt)}:
              </span>{" "}
              {cardio
                ? formatLastCardio(last.sets, format)
                : formatLastSets(last.sets, format, oneRep)}
            </p>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={t("options")}>
              <EllipsisVerticalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {exercise && (
              <DropdownMenuItem onSelect={() => setShowTutorial(true)}>
                <BookOpenIcon />
                {t("tutorial")}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={() => setShowNote(true)}>
              <NotebookTextIcon />
              {t("addNote")}
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => onRemove(value.id)}
            >
              <Trash2Icon />
              {t("remove")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      {showNote && (
        <div className="px-3 pb-2">
          <Textarea
            rows={1}
            value={value.note}
            onChange={(event) => {
              const note = event.target.value;
              update((e) => ({ ...e, note }));
            }}
            placeholder={t("notePlaceholder")}
            className="min-h-9"
          />
        </div>
      )}

      <div className="text-muted-foreground grid grid-cols-[2rem_1.75rem_1fr_1fr_2.5rem] items-center gap-x-2 border-t px-1.5 pt-2 pb-1 text-center text-xs font-medium">
        <span />
        <span>{t("set")}</span>
        {cardio ? (
          <>
            <span>{t("time")}</span>
            <span>km</span>
          </>
        ) : (
          <>
            <span className={cn(oneRep && "col-span-2")}>
              {exercise?.isBodyweight ? "+kg" : "kg"}
            </span>
            {!oneRep && <span>{t("reps")}</span>}
          </>
        )}
        <span />
      </div>

      <SortableList
        items={value.sets}
        onReorder={(sets) => update((e) => ({ ...e, sets }))}
        className="flex flex-col"
        renderItem={(s, index, setHandle) => {
          const number = index + 1;
          const issue = getSetIssue(s, cardio);
          const placeholder = last?.sets[index] ?? last?.sets.at(-1);
          const blank = isBlank(s, cardio);
          const done = !!s.done && !blank;
          const fill =
            blank && placeholder && toFill(placeholder, cardio, oneRep, format);

          return (
            <div
              className={cn(
                "grid grid-cols-[2rem_1.75rem_1fr_1fr_2.5rem] items-center gap-x-2 px-1.5 py-1 transition-colors",
                done && "from-primary/15 bg-linear-to-r to-transparent to-80%",
              )}
            >
              {setHandle}
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={t("setOptions", { number })}
                  className={cn(
                    "font-display flex size-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums transition-colors",
                    done
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground",
                  )}
                >
                  {number}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => removeSet(s.id)}
                  >
                    <Trash2Icon />
                    {t("removeSet")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {cardio ? (
                <>
                  <Input
                    inputMode="decimal"
                    enterKeyHint="next"
                    aria-label={t("setTime", { number })}
                    aria-invalid={issue === "duration"}
                    value={s.duration}
                    onChange={(event) =>
                      updateSet(s.id, { duration: event.target.value })
                    }
                    placeholder={
                      placeholder?.durationSeconds
                        ? formatClock(placeholder.durationSeconds)
                        : t("minutes")
                    }
                    className={setInputClass}
                  />
                  <Input
                    inputMode="decimal"
                    enterKeyHint="done"
                    aria-label={t("setDistance", { number })}
                    aria-invalid={issue === "distance"}
                    value={s.distanceKm}
                    onChange={(event) =>
                      updateSet(s.id, { distanceKm: event.target.value })
                    }
                    placeholder={
                      placeholder?.distanceKm
                        ? format.decimal(placeholder.distanceKm)
                        : "–"
                    }
                    className={setInputClass}
                  />
                </>
              ) : (
                <>
                  <Input
                    inputMode="decimal"
                    enterKeyHint={oneRep ? "done" : "next"}
                    aria-label={t("setWeight", { number })}
                    aria-invalid={issue === "weight"}
                    value={s.weightKg}
                    onChange={(event) => {
                      const weightKg = event.target.value;
                      updateSet(
                        s.id,
                        oneRep
                          ? { weightKg, reps: weightKg.trim() ? "1" : "" }
                          : { weightKg },
                      );
                    }}
                    placeholder={
                      placeholder ? format.decimal(placeholder.weightKg) : "0"
                    }
                    className={cn(setInputClass, oneRep && "col-span-2")}
                  />
                  {!oneRep && (
                    <Input
                      inputMode="numeric"
                      enterKeyHint="done"
                      aria-label={t("setReps", { number })}
                      aria-invalid={issue === "reps"}
                      value={s.reps}
                      onChange={(event) =>
                        updateSet(s.id, { reps: event.target.value })
                      }
                      placeholder={placeholder ? String(placeholder.reps) : "0"}
                      className={setInputClass}
                    />
                  )}
                </>
              )}
              <Button
                variant={done ? "default" : "ghost"}
                size="icon"
                className={cn("rounded-full", !done && "text-muted-foreground")}
                aria-label={t("setDone", { number })}
                aria-pressed={done}
                disabled={blank && !fill}
                onClick={() =>
                  updateSet(
                    s.id,
                    fill ? { ...fill, done: true } : { done: !done },
                  )
                }
              >
                <CheckIcon />
              </Button>
            </div>
          );
        }}
      />

      <div className="p-2.5 pt-1.5">
        <Button variant="secondary" className="w-full" onClick={addSet}>
          <PlusIcon />
          {t("addSet")}
        </Button>
      </div>

      {exercise && (
        <Sheet open={showTutorial} onOpenChange={setShowTutorial}>
          <SheetContent side="bottom">
            <SheetHeader>
              <SheetTitle>{exerciseText.name(exercise)}</SheetTitle>
            </SheetHeader>
            <div className="px-4 pb-6">
              <TutorialCard exercise={exercise} />
            </div>
          </SheetContent>
        </Sheet>
      )}
    </section>
  );
});

/** Last session's set as typed input, in the language's decimal style */
function toFill(
  last: NonNullable<LastPerformance>["sets"][number],
  cardio: boolean,
  oneRep: boolean,
  format: Format,
): Partial<DraftSet> | null {
  if (!cardio) {
    return {
      weightKg: format.decimal(last.weightKg),
      // Carries logged before they were one rep per set still save as 1
      reps: oneRep ? "1" : String(last.reps),
    };
  }
  if (last.durationSeconds === null) return null;

  return {
    duration: formatClock(last.durationSeconds),
    distanceKm: last.distanceKm === null ? "" : format.decimal(last.distanceKm),
  };
}

/** "30:00 · 5 km, 10:00" */
function formatLastCardio(
  sets: { durationSeconds: number | null; distanceKm: number | null }[],
  format: Format,
) {
  return sets
    .map((s) =>
      [
        s.durationSeconds !== null && formatClock(s.durationSeconds),
        s.distanceKm && format.km(s.distanceKm),
      ]
        .filter(Boolean)
        .join(" · "),
    )
    .join(", ");
}

/**
 * "80 kg × 5, 5, 4" or "60 kg × 8, 70 kg × 6" when weights differ, and just
 * "40 kg, 45 kg" for one-rep-per-set carries
 */
function formatLastSets(
  sets: { weightKg: number; reps: number }[],
  format: Format,
  oneRep: boolean,
) {
  if (oneRep) return sets.map((s) => format.kg(s.weightKg)).join(", ");

  const sameWeight = sets.every((s) => s.weightKg === sets[0]?.weightKg);

  if (sameWeight && sets[0]) {
    return `${format.kg(sets[0].weightKg)} × ${sets.map((s) => s.reps).join(", ")}`;
  }

  return sets.map((s) => `${format.kg(s.weightKg)} × ${s.reps}`).join(", ");
}
