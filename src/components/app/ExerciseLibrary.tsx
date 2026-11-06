"use client";

import { ChevronRightIcon, PlusIcon, XIcon } from "lucide-react";
import Link from "next/link";

import { Badge, Button, Skeleton } from "@/components/ui";
import { getExercisePath } from "@/config";
import {
  EQUIPMENT_LABELS,
  MUSCLE_GROUP_LABELS,
  type MuscleGroup,
} from "@/constants";
import { type MuscleGroupSelection, useExerciseFilter } from "@/hooks";
import type { RouterOutputs } from "@/trpc/react";
import { api } from "@/trpc/react";

import { ExerciseSearch, MuscleGroupStrip } from "./ExerciseFilters";
import { ExerciseFormDialog } from "./ExerciseFormDialog";
import { ExerciseImage } from "./ExerciseImage";
import { MuscleFigure } from "./MuscleFigure";

type Exercise = RouterOutputs["exercise"]["list"][number];

const countLabel = (count: number) =>
  `${count} ${count === 1 ? "exercise" : "exercises"}`;

/**
 * Starts on a grid of muscle groups, picking one (or searching) switches to
 * the exercises. The search field stays at the same spot in the tree in both
 * views, so typing on the grid doesn't drop focus when the view switches.
 */
export function ExerciseLibrary() {
  const { data: exercises, isPending } = api.exercise.list.useQuery();
  const { filtered, counts, filterProps } = useExerciseFilter(exercises, {
    persistKey: "barbell-log:exercises:muscle-group",
  });
  const { query, onQueryChange, muscleGroup, onMuscleGroupChange } =
    filterProps;
  const isBrowsing = muscleGroup !== null || query !== "";

  const openGroup = (group: MuscleGroupSelection) => {
    onMuscleGroupChange(group);
    window.scrollTo({ top: 0 });
  };

  const close = () => {
    onMuscleGroupChange(null);
    onQueryChange("");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-h-10 items-center gap-2">
        {isBrowsing ? (
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={close}
              aria-label="Back to muscle groups"
              className="-ml-2"
            >
              <XIcon />
            </Button>
            <h1 className="font-display flex-1 truncate text-3xl leading-none font-bold">
              {muscleGroup && muscleGroup !== "all"
                ? MUSCLE_GROUP_LABELS[muscleGroup]
                : "All exercises"}
            </h1>
          </>
        ) : (
          <h1 className="font-display flex-1 text-4xl leading-none font-bold">
            Exercises
          </h1>
        )}
        <ExerciseFormDialog>
          <Button size="sm">
            <PlusIcon />
            New
          </Button>
        </ExerciseFormDialog>
      </div>
      <ExerciseSearch query={query} onQueryChange={onQueryChange} />
      {isBrowsing ? (
        <>
          <MuscleGroupStrip {...filterProps} />
          <ExerciseGrid exercises={filtered} isPending={isPending} />
        </>
      ) : (
        <MuscleGroupGrid
          muscleGroups={filterProps.muscleGroups}
          counts={counts}
          total={exercises?.length ?? 0}
          isPending={isPending}
          onSelect={openGroup}
        />
      )}
    </div>
  );
}

interface MuscleGroupGridProps {
  muscleGroups: MuscleGroup[];
  counts: Partial<Record<MuscleGroup, number>>;
  total: number;
  isPending: boolean;
  onSelect: (group: MuscleGroupSelection) => void;
}

function MuscleGroupGrid({
  muscleGroups,
  counts,
  total,
  isPending,
  onSelect,
}: MuscleGroupGridProps) {
  return (
    <section className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => onSelect("all")}
        className="bg-card active:bg-accent flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors"
      >
        <span className="flex flex-col">
          <span className="font-medium">All exercises</span>
          <span className="text-muted-foreground text-xs">
            {isPending ? "Loading…" : countLabel(total)}
          </span>
        </span>
        <ChevronRightIcon className="text-muted-foreground size-4" />
      </button>
      <h2 className="font-display mt-2 text-2xl leading-none font-bold">
        Muscle groups
      </h2>
      <ul className="grid grid-cols-3 gap-2.5">
        {isPending
          ? Array.from({ length: 9 }, (_, i) => (
              <li key={i}>
                <Skeleton className="aspect-[4/5] rounded-2xl" />
              </li>
            ))
          : muscleGroups.map((group) => (
              <li key={group}>
                <button
                  type="button"
                  onClick={() => onSelect(group)}
                  className="bg-card active:bg-accent flex w-full flex-col items-center rounded-2xl border px-1.5 pt-2 pb-2.5 transition-[background-color,scale] active:scale-[0.97]"
                >
                  <MuscleFigure
                    muscleGroup={group}
                    className="aspect-square w-full"
                  />
                  <span className="mt-1.5 text-sm leading-tight font-semibold">
                    {MUSCLE_GROUP_LABELS[group]}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {counts[group] ?? 0}
                  </span>
                </button>
              </li>
            ))}
      </ul>
    </section>
  );
}

function ExerciseGrid({
  exercises,
  isPending,
}: {
  exercises: Exercise[];
  isPending: boolean;
}) {
  if (isPending) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="aspect-[4/5] rounded-2xl" />
        ))}
      </div>
    );
  }

  if (exercises.length === 0) {
    return (
      <p className="text-muted-foreground py-8 text-center">
        No exercises match.
      </p>
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-muted-foreground text-sm font-medium">
        {countLabel(exercises.length)}
      </h2>
      <ul className="grid grid-cols-2 gap-3">
        {exercises.map((exercise) => (
          <li key={exercise.id}>
            <Link
              href={getExercisePath(exercise.id)}
              className="bg-card relative flex h-full flex-col overflow-hidden rounded-2xl border transition-[scale] active:scale-[0.98]"
            >
              <ExerciseImage
                exercise={exercise}
                className="aspect-[4/3] w-full rounded-none"
              />
              {exercise.userId && (
                <Badge className="absolute top-2 left-2">Custom</Badge>
              )}
              <div className="flex flex-1 flex-col gap-0.5 p-3">
                <span className="line-clamp-2 text-sm leading-snug font-semibold">
                  {exercise.name}
                </span>
                <span className="text-muted-foreground mt-auto text-xs">
                  {MUSCLE_GROUP_LABELS[exercise.muscleGroup]} ·{" "}
                  {EQUIPMENT_LABELS[exercise.equipment]}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
