"use client";

import { BookmarkPlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui";
import { useErrorMessage } from "@/hooks";
import { api } from "@/trpc/react";

import { RoutineNameDialog } from "./RoutineNameDialog";

interface SaveAsRoutineButtonProps {
  /** A past workout's exercises, each with how many sets it had */
  exercises: { exerciseId: string; setCount: number }[];
  /** Icon only, for tight rows like the history list */
  compact?: boolean;
}

/** Saves a logged workout's exercises and set counts as a new routine */
export function SaveAsRoutineButton({
  exercises,
  compact,
}: SaveAsRoutineButtonProps) {
  const t = useTranslations();
  const errorMessage = useErrorMessage();
  const utils = api.useUtils();
  const [open, setOpen] = useState(false);

  const save = api.routine.save.useMutation({
    onSuccess: () => {
      void utils.routine.invalidate();
      setOpen(false);
      toast.success(t("routines.saved"));
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const label = t("workoutDetail.saveAsRoutine");

  return (
    <>
      <Button
        variant={compact ? "ghost" : "outline"}
        size={compact ? "icon" : "default"}
        aria-label={compact ? label : undefined}
        title={label}
        onClick={() => setOpen(true)}
      >
        <BookmarkPlusIcon />
        {!compact && label}
      </Button>
      <RoutineNameDialog
        open={open}
        onOpenChange={setOpen}
        title={label}
        isPending={save.isPending}
        onSubmit={(name) =>
          save.mutate({
            id: crypto.randomUUID(),
            name,
            exercises: exercises
              .filter((e) => e.setCount > 0)
              .map((e) => ({
                id: crypto.randomUUID(),
                exerciseId: e.exerciseId,
                // A routine holds at most 50 sets per exercise
                setCount: Math.min(e.setCount, 50),
              })),
          })
        }
      />
    </>
  );
}
