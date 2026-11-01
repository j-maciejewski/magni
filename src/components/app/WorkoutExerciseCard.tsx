"use client";

import {
  BookOpenIcon,
  CheckIcon,
  EllipsisVerticalIcon,
  NotebookTextIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import { useState } from "react";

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
import {
  cn,
  formatClock,
  formatDate,
  formatKg,
  formatKm,
  formatNumber,
} from "@/lib/utils";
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
  "font-display h-12 text-center text-2xl font-semibold tabular-nums placeholder:font-medium placeholder:text-muted-foreground/60 md:text-2xl";

type Exercise = RouterOutputs["exercise"]["list"][number];
type LastPerformance =
  | RouterOutputs["workout"]["lastPerformance"][string]
  | undefined;

interface WorkoutExerciseCardProps {
  value: DraftExercise;
  onChange: (value: DraftExercise) => void;
  onRemove: () => void;
  exercise: Exercise | undefined;
  last: LastPerformance;
  handle: React.ReactNode;
}

export function WorkoutExerciseCard({
  value,
  onChange,
  onRemove,
  exercise,
  last,
  handle,
}: WorkoutExerciseCardProps) {
  const [showNote, setShowNote] = useState(!!value.note);
  const [showTutorial, setShowTutorial] = useState(false);
  const cardio = !!value.cardio;

  const updateSet = (id: string, patch: Partial<DraftSet>) =>
    onChange({
      ...value,
      sets: value.sets.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });

  const addSet = () =>
    onChange({
      ...value,
      sets: [...value.sets, createDraftSet(value.sets.at(-1))],
    });

  const removeSet = (id: string) =>
    onChange({ ...value, sets: value.sets.filter((s) => s.id !== id) });

  return (
    <section className="bg-card rounded-2xl border">
      <header className="flex items-center gap-2 py-2.5 pr-1.5 pl-1">
        {handle}
        {exercise && <ExerciseImage exercise={exercise} className="size-10" />}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="truncate leading-tight font-semibold">
            {exercise?.name ?? "Unknown exercise"}
          </h2>
          {last && (
            <p className="text-muted-foreground truncate text-xs">
              <span className="text-foreground/80">
                {formatDate(last.startedAt)}:
              </span>{" "}
              {cardio ? formatLastCardio(last.sets) : formatLastSets(last.sets)}
            </p>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Exercise options">
              <EllipsisVerticalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {exercise && (
              <DropdownMenuItem onSelect={() => setShowTutorial(true)}>
                <BookOpenIcon />
                Tutorial
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={() => setShowNote(true)}>
              <NotebookTextIcon />
              Add note
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onSelect={onRemove}>
              <Trash2Icon />
              Remove exercise
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      {showNote && (
        <div className="px-3 pb-2">
          <Textarea
            rows={1}
            value={value.note}
            onChange={(event) =>
              onChange({ ...value, note: event.target.value })
            }
            placeholder="Note, e.g. seat height 4"
            className="min-h-9"
          />
        </div>
      )}

      <div className="text-muted-foreground grid grid-cols-[2rem_1.75rem_1fr_1fr_2.5rem] items-center gap-x-2 border-t px-1.5 pt-2 pb-1 text-center text-xs font-medium">
        <span />
        <span>Set</span>
        {cardio ? (
          <>
            <span>Time</span>
            <span>km</span>
          </>
        ) : (
          <>
            <span>{exercise?.isBodyweight ? "+kg" : "kg"}</span>
            <span>Reps</span>
          </>
        )}
        <span />
      </div>

      <SortableList
        items={value.sets}
        onReorder={(sets) => onChange({ ...value, sets })}
        className="flex flex-col"
        renderItem={(s, index, setHandle) => {
          const issue = getSetIssue(s, cardio);
          const placeholder = last?.sets[index] ?? last?.sets.at(-1);
          const blank = isBlank(s, cardio);
          const done = !!s.done && !blank;
          const fill = blank && placeholder && toFill(placeholder, cardio);

          return (
            <div
              className={cn(
                "grid grid-cols-[2rem_1.75rem_1fr_1fr_2.5rem] items-center gap-x-2 px-1.5 py-1 transition-colors",
                done && "bg-primary/10",
              )}
            >
              {setHandle}
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={`Set ${index + 1} options`}
                  className="bg-secondary text-muted-foreground font-display flex size-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums"
                >
                  {index + 1}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => removeSet(s.id)}
                  >
                    <Trash2Icon />
                    Remove set
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {cardio ? (
                <>
                  <Input
                    inputMode="decimal"
                    enterKeyHint="next"
                    aria-label={`Set ${index + 1} time in minutes or mm:ss`}
                    aria-invalid={issue === "duration"}
                    value={s.duration}
                    onChange={(event) =>
                      updateSet(s.id, { duration: event.target.value })
                    }
                    placeholder={
                      placeholder?.durationSeconds
                        ? formatClock(placeholder.durationSeconds)
                        : "min"
                    }
                    className={setInputClass}
                  />
                  <Input
                    inputMode="decimal"
                    enterKeyHint="done"
                    aria-label={`Set ${index + 1} distance in km`}
                    aria-invalid={issue === "distance"}
                    value={s.distanceKm}
                    onChange={(event) =>
                      updateSet(s.id, { distanceKm: event.target.value })
                    }
                    placeholder={
                      placeholder?.distanceKm
                        ? formatNumber(placeholder.distanceKm)
                        : "–"
                    }
                    className={setInputClass}
                  />
                </>
              ) : (
                <>
                  <Input
                    inputMode="decimal"
                    enterKeyHint="next"
                    aria-label={`Set ${index + 1} weight in kg`}
                    aria-invalid={issue === "weight"}
                    value={s.weightKg}
                    onChange={(event) =>
                      updateSet(s.id, { weightKg: event.target.value })
                    }
                    placeholder={
                      placeholder ? formatNumber(placeholder.weightKg) : "0"
                    }
                    className={setInputClass}
                  />
                  <Input
                    inputMode="numeric"
                    enterKeyHint="done"
                    aria-label={`Set ${index + 1} reps`}
                    aria-invalid={issue === "reps"}
                    value={s.reps}
                    onChange={(event) =>
                      updateSet(s.id, { reps: event.target.value })
                    }
                    placeholder={placeholder ? String(placeholder.reps) : "0"}
                    className={setInputClass}
                  />
                </>
              )}
              <Button
                variant={done ? "default" : "ghost"}
                size="icon"
                className={cn("rounded-full", !done && "text-muted-foreground")}
                aria-label={`Set ${index + 1} done`}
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
          Add set
        </Button>
      </div>

      {exercise && (
        <Sheet open={showTutorial} onOpenChange={setShowTutorial}>
          <SheetContent side="bottom">
            <SheetHeader>
              <SheetTitle>{exercise.name}</SheetTitle>
            </SheetHeader>
            <div className="px-4 pb-6">
              <TutorialCard exercise={exercise} />
            </div>
          </SheetContent>
        </Sheet>
      )}
    </section>
  );
}

/** Last session's set as typed input, decimal comma included */
function toFill(
  last: NonNullable<LastPerformance>["sets"][number],
  cardio: boolean,
): Partial<DraftSet> | null {
  if (!cardio) {
    return {
      weightKg: String(last.weightKg).replace(".", ","),
      reps: String(last.reps),
    };
  }
  if (last.durationSeconds === null) return null;

  return {
    duration: formatClock(last.durationSeconds),
    distanceKm:
      last.distanceKm === null ? "" : String(last.distanceKm).replace(".", ","),
  };
}

/** "30:00 · 5 km, 10:00" */
function formatLastCardio(
  sets: { durationSeconds: number | null; distanceKm: number | null }[],
) {
  return sets
    .map((s) =>
      [
        s.durationSeconds !== null && formatClock(s.durationSeconds),
        s.distanceKm && formatKm(s.distanceKm),
      ]
        .filter(Boolean)
        .join(" · "),
    )
    .join(", ");
}

/** "80 kg × 5, 5, 4" or "60 kg × 8, 70 kg × 6" when weights differ */
function formatLastSets(sets: { weightKg: number; reps: number }[]) {
  const sameWeight = sets.every((s) => s.weightKg === sets[0]?.weightKg);

  if (sameWeight && sets[0]) {
    return `${formatKg(sets[0].weightKg)} × ${sets.map((s) => s.reps).join(", ")}`;
  }

  return sets.map((s) => `${formatKg(s.weightKg)} × ${s.reps}`).join(", ");
}
