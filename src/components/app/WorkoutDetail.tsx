"use client";

import {
  ArrowLeftIcon,
  Link2Icon,
  PencilIcon,
  RepeatIcon,
  Share2Icon,
  Trash2Icon,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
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
  Button,
  Skeleton,
} from "@/components/ui";
import { getExercisePath, Path } from "@/config";
import {
  useErrorMessage,
  useFormat,
  useShareWorkout,
  useWorkoutDraft,
} from "@/hooks";
import {
  fromWorkout,
  repeatWorkout,
  toSaveInput,
  type WorkoutDraft,
} from "@/lib/workoutDraft";
import { api } from "@/trpc/react";

import { SaveAsRoutineButton } from "./SaveAsRoutineButton";
import { WorkoutSetList } from "./WorkoutSetList";

/**
 * Editing a finished workout is rare, and the editor pulls in dnd-kit, the
 * exercise picker and the tutorial cards, so it loads only when the pencil is
 * pressed instead of on every history detail view.
 */
const WorkoutEditor = dynamic(
  () => import("./WorkoutEditor").then((m) => m.WorkoutEditor),
  {
    loading: () => (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    ),
  },
);

/** Whether a draft is open, and if it's still uploading; not its contents */
const selectDraftState = (draft: WorkoutDraft | null) =>
  draft ? (draft.finishedAt ? "saving" : "open") : null;

export function WorkoutDetail({ id }: { id: string }) {
  const t = useTranslations("workoutDetail");
  const tAll = useTranslations();
  const format = useFormat();
  const errorMessage = useErrorMessage();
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
  const [draftState, setDraft] = useWorkoutDraft(selectDraftState);
  const [confirmingRepeat, setConfirmingRepeat] = useState(false);
  const sharing = useShareWorkout();

  const save = api.workout.save.useMutation({
    onSuccess: () => {
      void utils.workout.invalidate();
      setEditing(null);
      toast.success(t("updated"));
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const remove = api.workout.remove.useMutation({
    onSuccess: () => {
      void utils.workout.invalidate();
      toast.success(t("deleted"));
      router.replace(Path.HISTORY);
    },
    onError: (error) => toast.error(errorMessage(error)),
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
    return <p className="text-muted-foreground">{t("notFound")}</p>;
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
        toast.error(errorMessage(result.error));
        return;
      }

      save.mutate(result.input);
    };

    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-3xl leading-none font-semibold">
            {t("editTitle")}
          </h1>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setEditing(null)}>
              {tAll("common.cancel")}
            </Button>
            <Button onClick={onSave} disabled={save.isPending}>
              {tAll("common.save")}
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
    if (draftState === "saving") {
      toast.error(t("stillSaving"));
    } else if (draftState === "open") {
      setConfirmingRepeat(true);
    } else {
      startRepeat();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Button asChild variant="ghost" size="sm" className="-ml-3 self-start">
        <Link href={Path.HISTORY}>
          <ArrowLeftIcon />
          {t("back")}
        </Link>
      </Button>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl leading-none font-semibold">
            {format.date(workout.startedAt)}
          </h1>
          <p className="text-muted-foreground text-sm">
            {format.time(workout.startedAt)}
            {workout.finishedAt &&
              ` · ${format.duration(workout.startedAt, workout.finishedAt)}`}
          </p>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={tAll("share.shareLabel")}
            disabled={sharing.isPending}
            onClick={() => void sharing.share(workout)}
          >
            <Share2Icon />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("repeat")}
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
                <AlertDialogTitle>{t("replaceTitle")}</AlertDialogTitle>
                <AlertDialogDescription>
                  {tAll("workout.loseEverything")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{tAll("common.keepIt")}</AlertDialogCancel>
                <AlertDialogAction onClick={startRepeat}>
                  {t("replace")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("editTitle")}
            onClick={() => setEditing(fromWorkout(workout, format.decimal))}
          >
            <PencilIcon />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={t("deleteLabel")}>
                <Trash2Icon />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t("deleteTitle")}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t("deleteBody")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{tAll("common.cancel")}</AlertDialogCancel>
                <AlertDialogAction onClick={() => remove.mutate({ id })}>
                  {tAll("common.delete")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <SaveAsRoutineButton
        exercises={workout.exercises.map((e) => ({
          exerciseId: e.exerciseId,
          setCount: e.sets.length,
        }))}
      />

      {workout.shareId && (
        <div className="bg-card flex items-center gap-3 rounded-xl border py-2 pr-2 pl-4">
          <Link2Icon className="text-primary size-4 shrink-0" />
          <p className="text-muted-foreground flex-1 text-sm">
            {tAll("share.publicNotice")}
          </p>
          <Button
            variant="ghost"
            size="sm"
            disabled={sharing.isPending}
            onClick={() => sharing.unshare(workout.id)}
          >
            {tAll("share.stop")}
          </Button>
        </div>
      )}

      {workout.note && (
        <p className="bg-card rounded-xl border p-3 text-sm whitespace-pre-line">
          {workout.note}
        </p>
      )}

      <WorkoutSetList
        exercises={workout.exercises}
        records={workout.records}
        exerciseHref={(e) => getExercisePath(e.exerciseId)}
      />
    </div>
  );
}
