"use client";

import {
  CheckIcon,
  CloudOffIcon,
  Loader2Icon,
  NotebookPenIcon,
  Trash2Icon,
} from "lucide-react";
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
  AlertDialogTrigger,
  Button,
} from "@/components/ui";
import { useOnline, useWorkoutDraft } from "@/hooks";
import { formatDate, formatTime } from "@/lib/utils";
import { createDraft, toSaveInput } from "@/lib/workoutDraft";

import { WorkoutEditor } from "./WorkoutEditor";

export function ActiveWorkout() {
  const [draft, setDraft] = useWorkoutDraft();
  const isOnline = useOnline();

  if (!draft) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <NotebookPenIcon className="text-primary size-12" />
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Ready to train?</h1>
          <p className="text-muted-foreground">
            Your workout is saved on this phone as you go.
          </p>
        </div>
        <Button size="lg" onClick={() => setDraft(createDraft())}>
          Start workout
        </Button>
      </div>
    );
  }

  if (draft.finishedAt) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        {isOnline ? (
          <Loader2Icon className="text-primary size-10 animate-spin" />
        ) : (
          <CloudOffIcon className="text-muted-foreground size-10" />
        )}
        <h1 className="text-xl font-semibold">
          {isOnline ? "Saving workout…" : "Waiting for a connection"}
        </h1>
        <p className="text-muted-foreground max-w-xs text-sm">
          {isOnline
            ? "Hang on a second."
            : "Your workout is safe on this phone and will upload automatically once you're back online."}
        </p>
      </div>
    );
  }

  const finish = () => {
    const finishedAt = new Date();
    const result = toSaveInput(draft, finishedAt);

    if ("error" in result) {
      toast.error(result.error);
      return;
    }

    // DraftSync picks it up from here
    setDraft({ ...draft, finishedAt: finishedAt.toISOString() });
  };

  const startedAt = new Date(draft.startedAt);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Workout</h1>
          <p className="text-muted-foreground text-sm">
            {formatDate(startedAt)}, {formatTime(startedAt)}
          </p>
        </div>
        <div className="flex gap-1">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Discard workout">
                <Trash2Icon />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Discard this workout?</AlertDialogTitle>
                <AlertDialogDescription>
                  Everything logged in it will be lost.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction onClick={() => setDraft(null)}>
                  Discard
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button onClick={finish}>
            <CheckIcon />
            Finish
          </Button>
        </div>
      </div>
      <WorkoutEditor value={draft} onChange={setDraft} />
    </div>
  );
}
