"use client";

import { CheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  Badge,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui";
import { useExerciseFilter, useExerciseText } from "@/hooks";
import { api } from "@/trpc/react";

import { ExerciseFilters } from "./ExerciseFilters";
import { ExerciseImage } from "./ExerciseImage";

interface ExercisePickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (exerciseId: string) => void;
  /** Already in the workout, shown with a check */
  selectedIds: string[];
  children: React.ReactNode;
}

export function ExercisePicker({
  open,
  onOpenChange,
  onPick,
  selectedIds,
  children,
}: ExercisePickerProps) {
  const t = useTranslations();
  const exerciseText = useExerciseText();
  const { data: exercises } = api.exercise.list.useQuery();
  const { filtered, filterProps } = useExerciseFilter(exercises);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="bottom" className="flex h-[85dvh] flex-col gap-0">
        <SheetHeader>
          <SheetTitle>{t("picker.title")}</SheetTitle>
        </SheetHeader>
        <div className="px-4 pb-3">
          <ExerciseFilters {...filterProps} />
        </div>
        <ul className="flex-1 divide-y overflow-y-auto border-t">
          {filtered.map((exercise) => (
            <li key={exercise.id}>
              <button
                type="button"
                onClick={() => onPick(exercise.id)}
                className="active:bg-accent flex w-full items-center gap-3 px-4 py-3 text-left"
              >
                <ExerciseImage exercise={exercise} className="size-10" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">
                    {exerciseText.name(exercise)}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {t(`muscleGroups.${exercise.muscleGroup}`)}
                  </span>
                </div>
                {exercise.userId && (
                  <Badge variant="outline">{t("common.custom")}</Badge>
                )}
                {selectedIds.includes(exercise.id) && (
                  <CheckIcon className="text-primary size-4" />
                )}
              </button>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
