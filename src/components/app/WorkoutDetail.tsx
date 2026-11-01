"use client";

import {
  ArrowLeftIcon,
  BookmarkPlusIcon,
  PencilIcon,
  RepeatIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  AlertDialogTrigger,
  Badge,
  Button,
  Skeleton,
} from "@/components/ui";
import { getExercisePath, Path } from "@/config";
import { isCardio } from "@/constants";
import { useWorkoutDraft } from "@/hooks";
import { METRIC_LABELS } from "@/lib/metrics";
import {
  formatClock,
  formatDate,
  formatDuration,
  formatKg,
  formatKm,
  formatPace,
  formatTime,
} from "@/lib/utils";
import {
  fromWorkout,
  repeatWorkout,
  toSaveInput,
  type WorkoutDraft,
} from "@/lib/workoutDraft";
import { api } from "@/trpc/react";

import { RoutineNameDialog } from "./RoutineNameDialog";
import { WorkoutEditor } from "./WorkoutEditor";

export function WorkoutDetail({ id }: { id: string }) {
  const router = useRouter();
  const utils = api.useUtils();
  const {
    data: workout,
    isPending,
    error,
  } = api.workout.byId.useQuery({
    id,
  });
  const [editing, setEditing] = useState<WorkoutDraft | null>(null);
  const [draft, setDraft] = useWorkoutDraft();
  const [confirmingRepeat, setConfirmingRepeat] = useState(false);
  const [savingRoutine, setSavingRoutine] = useState(false);

  const save = api.workout.save.useMutation({
    onSuccess: () => {
      void utils.workout.invalidate();
      setEditing(null);
      toast.success("Workout updated");
    },
    onError: (error) => toast.error(error.message),
  });

  const saveRoutine = api.routine.save.useMutation({
    onSuccess: () => {
      void utils.routine.invalidate();
      setSavingRoutine(false);
      toast.success("Routine saved");
    },
    onError: (error) => toast.error(error.message),
  });

  const remove = api.workout.remove.useMutation({
    onSuccess: () => {
      void utils.workout.invalidate();
      toast.success("Workout deleted");
      router.replace(Path.HISTORY);
    },
    onError: (error) => toast.error(error.message),
  });

  if (isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  if (error) {
    return <p className="text-muted-foreground">Workout not found.</p>;
  }

  if (editing) {
    const onSave = () => {
      // Moving the start time moves the end with it, keeping the duration
      const shift =
        new Date(editing.startedAt).getTime() - workout.startedAt.getTime();
      const finishedAt = new Date(
        (workout.finishedAt ?? workout.startedAt).getTime() + shift,
      );
      const result = toSaveInput(editing, finishedAt);

      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      save.mutate(result.input);
    };

    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-4xl leading-none font-bold">
            Edit workout
          </h1>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={onSave} disabled={save.isPending}>
              Save
            </Button>
          </div>
        </div>
        <WorkoutEditor value={editing} onChange={setEditing} />
      </div>
    );
  }

  const startRepeat = () => {
    setDraft(repeatWorkout(workout));
    router.push(Path.WORKOUT);
  };

  const onRepeat = () => {
    // A finished draft is still uploading, replacing it would lose it
    if (draft?.finishedAt) {
      toast.error("Your last workout is still saving");
    } else if (draft) {
      setConfirmingRepeat(true);
    } else {
      startRepeat();
    }
  };

  const recordLabels = new Map<string, string[]>();
  for (const r of workout.records) {
    recordLabels.set(r.setId, [
      ...(recordLabels.get(r.setId) ?? []),
      METRIC_LABELS[r.metric],
    ]);
  }

  return (
    <div className="flex flex-col gap-4">
      <Button asChild variant="ghost" size="sm" className="-ml-3 self-start">
        <Link href={Path.HISTORY}>
          <ArrowLeftIcon />
          History
        </Link>
      </Button>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl leading-none font-bold">
            {formatDate(workout.startedAt)}
          </h1>
          <p className="text-muted-foreground text-sm">
            {formatTime(workout.startedAt)}
            {workout.finishedAt &&
              ` · ${formatDuration(workout.startedAt, workout.finishedAt)}`}
          </p>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Repeat workout"
            onClick={onRepeat}
          >
            <RepeatIcon />
          </Button>
          <AlertDialog
            open={confirmingRepeat}
            onOpenChange={setConfirmingRepeat}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Replace the workout in progress?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Everything logged in it will be lost.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep it</AlertDialogCancel>
                <AlertDialogAction onClick={startRepeat}>
                  Replace
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Save as routine"
            onClick={() => setSavingRoutine(true)}
          >
            <BookmarkPlusIcon />
          </Button>
          <RoutineNameDialog
            open={savingRoutine}
            onOpenChange={setSavingRoutine}
            title="Save as routine"
            isPending={saveRoutine.isPending}
            onSubmit={(name) =>
              saveRoutine.mutate({
                id: crypto.randomUUID(),
                name,
                exercises: workout.exercises.map((e) => ({
                  id: crypto.randomUUID(),
                  exerciseId: e.exerciseId,
                  setCount: e.sets.length,
                })),
              })
            }
          />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Edit workout"
            onClick={() => setEditing(fromWorkout(workout))}
          >
            <PencilIcon />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Delete workout">
                <Trash2Icon />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this workout?</AlertDialogTitle>
                <AlertDialogDescription>
                  Its sets are removed from your history and progress. This
                  can't be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => remove.mutate({ id })}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {workout.note && (
        <p className="bg-card rounded-2xl border p-3 text-sm whitespace-pre-line">
          {workout.note}
        </p>
      )}

      {workout.exercises.map((e) => (
        <section key={e.id} className="bg-card rounded-2xl border">
          <header className="border-b px-4 py-3">
            <Link
              href={getExercisePath(e.exerciseId)}
              className="font-semibold"
            >
              {e.exercise.name}
            </Link>
            {e.note && (
              <p className="text-muted-foreground text-sm">{e.note}</p>
            )}
          </header>
          <ol className="divide-y">
            {e.sets.map((set, index) => (
              <li
                key={set.id}
                className="flex items-center gap-4 px-4 py-2.5 tabular-nums"
              >
                <span className="bg-secondary text-muted-foreground font-display flex size-7 items-center justify-center rounded-full text-sm font-semibold">
                  {index + 1}
                </span>
                {isCardio(e.exercise.muscleGroup) ? (
                  <>
                    <span className="font-display flex-1 text-xl font-semibold">
                      {formatClock(set.durationSeconds ?? 0)}
                      {set.distanceKm ? ` · ${formatKm(set.distanceKm)}` : ""}
                    </span>
                    <span className="text-muted-foreground text-sm">
                      {formatPace(set.durationSeconds ?? 0, set.distanceKm)}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-display flex-1 text-xl font-semibold">
                      {e.exercise.isBodyweight
                        ? set.weightKg > 0
                          ? `BW + ${formatKg(set.weightKg)}`
                          : "Bodyweight"
                        : formatKg(set.weightKg)}
                    </span>
                    {recordLabels.has(set.id) && (
                      <Badge
                        title={`New PR: ${recordLabels.get(set.id)!.join(", ")}`}
                      >
                        PR
                      </Badge>
                    )}
                    <span className="font-display text-xl font-semibold">
                      × {set.reps}
                    </span>
                  </>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
