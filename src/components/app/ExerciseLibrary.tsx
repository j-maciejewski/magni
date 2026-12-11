"use client";

import { ChevronRightIcon, PlayIcon, PlusIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Badge, Button, Skeleton } from "@/components/ui";
import { getExercisePath } from "@/config";
import type { MuscleGroup } from "@/constants";
import {
  type MuscleGroupSelection,
  useExerciseFilter,
  useExerciseText,
} from "@/hooks";
import type { RouterOutputs } from "@/trpc/react";
import { api } from "@/trpc/react";

import { ExerciseSearch, MuscleGroupStrip } from "./ExerciseFilters";
import { ExerciseFormDialog } from "./ExerciseFormDialog";
import { ExerciseImage } from "./ExerciseImage";
import { MuscleFigure } from "./MuscleFigure";

type Exercise = RouterOutputs["exercise"]["list"][number];

/**
 * Starts on a grid of muscle groups, picking one (or searching) switches to
 * the exercises. The search field stays at the same spot in the tree in both
 * views, so typing on the grid doesn't drop focus when the view switches.
 */
export function ExerciseLibrary() {
  const t = useTranslations();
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
              aria-label={t("library.back")}
              className="-ml-2"
            >
              <XIcon />
            </Button>
            <h1 className="font-display flex-1 truncate text-3xl leading-none font-semibold">
              {muscleGroup && muscleGroup !== "all"
                ? t(`muscleGroups.${muscleGroup}`)
                : t("library.allExercises")}
            </h1>
          </>
        ) : (
          <h1 className="font-display flex-1 text-3xl leading-none font-semibold">
            {t("library.heading")}
          </h1>
        )}
        <ExerciseFormDialog>
          <Button size="sm">
            <PlusIcon />
            {t("library.new")}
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
  const t = useTranslations();

  return (
    <section className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => onSelect("all")}
        className="bg-card active:bg-accent flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors"
      >
        <span className="flex flex-col">
          <span className="font-medium">{t("library.allExercises")}</span>
          <span className="text-muted-foreground text-xs">
            {isPending
              ? t("common.loading")
              : t("library.count", { count: total })}
          </span>
        </span>
        <ChevronRightIcon className="text-muted-foreground size-4" />
      </button>
      <h2 className="font-display mt-2 text-2xl leading-none font-semibold">
        {t("library.muscleGroups")}
      </h2>
      <ul className="grid grid-cols-3 gap-2.5">
        {isPending
          ? Array.from({ length: 9 }, (_, i) => (
              <li key={i}>
                <Skeleton className="aspect-[4/5] rounded-xl" />
              </li>
            ))
          : muscleGroups.map((group) => (
              <li key={group}>
                <button
                  type="button"
                  onClick={() => onSelect(group)}
                  className="bg-card active:bg-accent flex w-full flex-col items-center rounded-xl border px-1.5 pt-2 pb-2.5 transition-[background-color,scale] active:scale-[0.97]"
                >
                  <MuscleFigure
                    muscleGroup={group}
                    className="aspect-square w-full"
                  />
                  <span className="mt-1.5 text-sm leading-tight font-semibold">
                    {t(`muscleGroups.${group}`)}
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
  const t = useTranslations();
  const exerciseText = useExerciseText();

  if (isPending) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="aspect-[4/5] rounded-xl" />
        ))}
      </div>
    );
  }

  if (exercises.length === 0) {
    return (
      <p className="text-muted-foreground py-8 text-center">
        {t("library.noMatch")}
      </p>
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-muted-foreground text-sm font-medium">
        {t("library.count", { count: exercises.length })}
      </h2>
      <ul className="grid grid-cols-2 gap-3">
        {exercises.map((exercise) => (
          <li key={exercise.id}>
            <Link
              href={getExercisePath(exercise.id)}
              className="bg-card relative flex h-full flex-col overflow-hidden rounded-xl border transition-[scale] active:scale-[0.98]"
            >
              <ExerciseImage
                exercise={exercise}
                className="aspect-[4/3] w-full rounded-none"
              />
              {exercise.videos.length > 0 && (
                <span
                  role="img"
                  aria-label={t("library.hasVideo")}
                  className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-black/60 text-white"
                >
                  <PlayIcon className="size-3 fill-current" />
                </span>
              )}
              {exercise.userId && (
                <Badge className="absolute top-2 left-2">
                  {t("common.custom")}
                </Badge>
              )}
              <div className="flex flex-1 flex-col gap-0.5 p-3">
                <span className="line-clamp-2 text-sm leading-snug font-semibold">
                  {exerciseText.name(exercise)}
                </span>
                <span className="text-muted-foreground mt-auto text-xs">
                  {t(`muscleGroups.${exercise.muscleGroup}`)} ·{" "}
                  {t(`equipment.${exercise.equipment}`)}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
