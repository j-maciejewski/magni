"use client";

import { EllipsisVerticalIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui";
import { isCardio } from "@/constants";
import { createDraftFrom, type WorkoutDraft } from "@/lib/workoutDraft";
import { api, type RouterOutputs } from "@/trpc/react";

import { RoutineNameDialog } from "./RoutineNameDialog";

type Routine = RouterOutputs["routine"]["list"][number];

/** Saved routines, each starting a workout with its exercises when tapped */
export function RoutineList({
  onStart,
}: {
  onStart: (draft: WorkoutDraft) => void;
}) {
  const { data: routines } = api.routine.list.useQuery();

  if (!routines?.length) return null;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-muted-foreground text-sm font-medium">Routines</h2>
      <ul className="bg-card divide-y rounded-2xl border">
        {routines.map((routine) => (
          <RoutineRow
            key={routine.id}
            routine={routine}
            onStart={() =>
              onStart(
                createDraftFrom(
                  routine.exercises.map((e) => ({
                    exerciseId: e.exerciseId,
                    cardio: isCardio(e.exercise.muscleGroup),
                    note: "",
                    setCount: e.setCount,
                  })),
                ),
              )
            }
          />
        ))}
      </ul>
    </section>
  );
}

function RoutineRow({
  routine,
  onStart,
}: {
  routine: Routine;
  onStart: () => void;
}) {
  const utils = api.useUtils();
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const rename = api.routine.rename.useMutation({
    onSuccess: () => {
      void utils.routine.invalidate();
      setRenaming(false);
      toast.success("Routine renamed");
    },
    onError: (error) => toast.error(error.message),
  });

  const remove = api.routine.remove.useMutation({
    onSuccess: () => {
      void utils.routine.invalidate();
      toast.success("Routine deleted");
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <li className="flex items-center gap-1 pr-2">
      <button
        type="button"
        onClick={onStart}
        className="active:bg-accent flex min-w-0 flex-1 flex-col gap-0.5 rounded-l-2xl p-4 text-left"
      >
        <span className="truncate font-medium">{routine.name}</span>
        <span className="text-muted-foreground truncate text-xs">
          {routine.exercises.map((e) => e.exercise.name).join(", ")}
        </span>
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`${routine.name} options`}
          >
            <EllipsisVerticalIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setRenaming(true)}>
            <PencilIcon />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setDeleting(true)}
          >
            <Trash2Icon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <RoutineNameDialog
        open={renaming}
        onOpenChange={setRenaming}
        title="Rename routine"
        defaultName={routine.name}
        isPending={rename.isPending}
        onSubmit={(name) => rename.mutate({ id: routine.id, name })}
      />
      <AlertDialog open={deleting} onOpenChange={setDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{routine.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Your logged workouts aren't affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => remove.mutate({ id: routine.id })}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}
