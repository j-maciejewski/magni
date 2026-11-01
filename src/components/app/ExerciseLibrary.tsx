"use client";

import { ChevronRightIcon, PlusIcon } from "lucide-react";
import Link from "next/link";

import { Badge, Button, Skeleton } from "@/components/ui";
import { getExercisePath } from "@/config";
import { EQUIPMENT_LABELS, MUSCLE_GROUP_LABELS } from "@/constants";
import { useExerciseFilter } from "@/hooks";
import { api } from "@/trpc/react";

import { ExerciseFilters } from "./ExerciseFilters";
import { ExerciseFormDialog } from "./ExerciseFormDialog";
import { ExerciseImage } from "./ExerciseImage";

export function ExerciseLibrary() {
  const { data: exercises, isPending } = api.exercise.list.useQuery();
  const { filtered, filterProps } = useExerciseFilter(exercises, {
    persistKey: "barbell-log:exercises:muscle-group",
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl leading-none font-bold">
          Exercises
        </h1>
        <ExerciseFormDialog>
          <Button size="sm">
            <PlusIcon />
            New
          </Button>
        </ExerciseFormDialog>
      </div>
      <ExerciseFilters {...filterProps} />
      {isPending ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-muted-foreground py-8 text-center">
          No exercises match.
        </p>
      ) : (
        <ul className="bg-card flex flex-col divide-y rounded-2xl border">
          {filtered.map((exercise) => (
            <li key={exercise.id}>
              <Link
                href={getExercisePath(exercise.id)}
                className="active:bg-accent flex items-center gap-3 px-4 py-3"
              >
                <ExerciseImage exercise={exercise} className="size-10" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{exercise.name}</span>
                  <span className="text-muted-foreground text-xs">
                    {MUSCLE_GROUP_LABELS[exercise.muscleGroup]} ·{" "}
                    {EQUIPMENT_LABELS[exercise.equipment]}
                  </span>
                </div>
                {exercise.userId && <Badge variant="outline">Custom</Badge>}
                <ChevronRightIcon className="text-muted-foreground size-4" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
