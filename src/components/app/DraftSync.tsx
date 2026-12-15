"use client";

import { TRPCClientError } from "@trpc/client";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { toast } from "sonner";

import {
  useErrorMessage,
  useExerciseText,
  useFinishedWorkout,
  useFormat,
  useWorkoutDraft,
} from "@/hooks";
import { toSaveInput, type WorkoutDraft } from "@/lib/workoutDraft";
import { api, type RouterOutputs } from "@/trpc/react";

type SavedRecord = RouterOutputs["workout"]["save"]["records"][number];

/** The id of a finished draft waiting to upload; ignores typing in the editor */
const selectPendingId = (draft: WorkoutDraft | null) =>
  draft?.finishedAt ? draft.id : null;

const isNetworkError = (error: unknown) =>
  !(error instanceof TRPCClientError) || !error.data;

/** One record per exercise, preferring the top set */
function pickRecords(records: SavedRecord[]) {
  const byExercise = new Map<string, SavedRecord>();
  for (const metric of ["topSet", "e1rm", "maxReps"] as const) {
    for (const r of records) {
      if (r.metric === metric && !byExercise.has(r.exerciseId)) {
        byExercise.set(r.exerciseId, r);
      }
    }
  }

  return [...byExercise.values()];
}

/** "Bench Press 100 kg", "Pull-up 12 reps" */
function useDescribeRecord() {
  const t = useTranslations();
  const format = useFormat();
  const exerciseText = useExerciseText();

  return (r: SavedRecord) => {
    const name = exerciseText.name({
      name: r.exerciseName,
      slug: r.exerciseSlug,
    });

    switch (r.metric) {
      case "maxReps":
        return t("sync.recordReps", { name, count: r.value });
      case "e1rm":
        return t("sync.recordE1rm", {
          name,
          weight: format.kg(Math.round(r.value * 2) / 2),
          metric: t("metrics.e1rm"),
        });
      default:
        return t("sync.recordWeight", { name, weight: format.kg(r.value) });
    }
  };
}

/**
 * Uploads a finished draft and keeps retrying while offline. Mounted in the
 * app layout so it also resumes after the app is reopened.
 */
export function DraftSync() {
  const t = useTranslations("sync");
  const describeRecord = useDescribeRecord();
  const errorMessage = useErrorMessage();
  const [pendingId, setDraft, getDraft] = useWorkoutDraft(selectPendingId);
  const [, setFinishedId] = useFinishedWorkout();
  const utils = api.useUtils();

  const save = api.workout.save.useMutation({
    // Paused while offline, resumed by React Query once back online
    retry: (_, error) => isNetworkError(error),
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30_000),
    onSuccess: ({ id, records }) => {
      setDraft((current) => (current?.id === id ? null : current));
      setFinishedId(id);
      void utils.workout.invalidate();
      const prs = pickRecords(records).map(describeRecord);
      toast.success(
        prs.length > 0
          ? t("savedWithRecords", {
              count: prs.length,
              records: prs.join(", "),
            })
          : t("saved"),
      );
    },
    onError: (error) => {
      // The server rejected it; hand the draft back for fixing
      setDraft((current) => current && { ...current, finishedAt: null });
      toast.error(errorMessage(error));
    },
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: fire once per finished draft
  useEffect(() => {
    const draft = getDraft();
    if (!draft?.finishedAt || save.isPending) return;

    const result = toSaveInput(draft, new Date(draft.finishedAt));

    if ("error" in result) {
      setDraft((current) => current && { ...current, finishedAt: null });
      toast.error(errorMessage(result.error));
      return;
    }

    save.mutate(result.input);
  }, [pendingId]);

  return null;
}
