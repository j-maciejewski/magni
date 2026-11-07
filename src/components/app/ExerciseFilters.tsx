"use client";

import { LayoutGridIcon, SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import { Input } from "@/components/ui";
import type { MuscleGroup } from "@/constants";
import type { MuscleGroupSelection } from "@/hooks";
import { cn } from "@/lib/utils";

import { MuscleFigure } from "./MuscleFigure";

interface ExerciseSearchProps {
  query: string;
  onQueryChange: (query: string) => void;
}

export function ExerciseSearch({ query, onQueryChange }: ExerciseSearchProps) {
  const t = useTranslations("filters");

  return (
    <div className="relative">
      <SearchIcon className="text-muted-foreground absolute top-1/2 left-3.5 size-4 -translate-y-1/2" />
      <Input
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder={t("search")}
        aria-label={t("search")}
        className="h-11 rounded-full pl-10"
      />
    </div>
  );
}

interface MuscleGroupStripProps {
  muscleGroup: MuscleGroupSelection;
  onMuscleGroupChange: (muscleGroup: MuscleGroupSelection) => void;
  /** Only the groups that have exercises */
  muscleGroups: MuscleGroup[];
}

/** Horizontally scrolling body figures, one per muscle group */
export function MuscleGroupStrip({
  muscleGroup,
  onMuscleGroupChange,
  muscleGroups,
}: MuscleGroupStripProps) {
  const t = useTranslations();
  const selectedRef = useRef<HTMLButtonElement>(null);

  // Groups near the end start off screen, e.g. after coming back from an exercise
  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, []);

  return (
    <div className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pt-0.5 pb-1">
      {(["all", ...muscleGroups] as const).map((group) => {
        const isSelected =
          group === muscleGroup || (group === "all" && !muscleGroup);

        return (
          <button
            key={group}
            ref={isSelected ? selectedRef : undefined}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onMuscleGroupChange(group)}
            className="flex w-16 shrink-0 flex-col items-center gap-1"
          >
            <span
              className={cn(
                "bg-card flex size-16 items-center justify-center rounded-2xl border transition-colors",
                isSelected && "border-primary bg-accent ring-primary ring-1",
              )}
            >
              {group === "all" ? (
                <LayoutGridIcon className="text-muted-foreground size-6" />
              ) : (
                <MuscleFigure muscleGroup={group} className="size-14" />
              )}
            </span>
            <span
              className={cn(
                "text-muted-foreground w-full truncate text-center text-xs",
                isSelected && "text-foreground font-medium",
              )}
            >
              {group === "all" ? t("filters.all") : t(`muscleGroups.${group}`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

type ExerciseFiltersProps = ExerciseSearchProps & MuscleGroupStripProps;

export function ExerciseFilters(props: ExerciseFiltersProps) {
  return (
    <div className="flex flex-col gap-3">
      <ExerciseSearch {...props} />
      <MuscleGroupStrip {...props} />
    </div>
  );
}
