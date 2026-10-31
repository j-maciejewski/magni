"use client";

import { SearchIcon } from "lucide-react";

import { Input } from "@/components/ui";
import { MUSCLE_GROUP_LABELS, type MuscleGroup } from "@/constants";
import { cn } from "@/lib/utils";

interface ExerciseFiltersProps {
  query: string;
  onQueryChange: (query: string) => void;
  muscleGroup: MuscleGroup | null;
  onMuscleGroupChange: (muscleGroup: MuscleGroup | null) => void;
  /** Only the groups that have exercises */
  muscleGroups: MuscleGroup[];
}

export function ExerciseFilters({
  query,
  onQueryChange,
  muscleGroup,
  onMuscleGroupChange,
  muscleGroups,
}: ExerciseFiltersProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <SearchIcon className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search exercises"
          className="pl-9"
        />
      </div>
      <div className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1">
        {[null, ...muscleGroups].map((group) => (
          <button
            key={group ?? "all"}
            type="button"
            onClick={() => onMuscleGroupChange(group)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-sm font-medium transition-colors",
              group === muscleGroup
                ? "border-primary bg-primary text-primary-foreground"
                : "text-muted-foreground",
            )}
          >
            {group ? MUSCLE_GROUP_LABELS[group] : "All"}
          </button>
        ))}
      </div>
    </div>
  );
}
