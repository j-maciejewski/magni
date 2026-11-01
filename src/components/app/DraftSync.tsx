"use client";

import { TRPCClientError } from "@trpc/client";
import { useEffect } from "react";
import { toast } from "sonner";

import { useWorkoutDraft } from "@/hooks";
import { METRIC_LABELS } from "@/lib/metrics";
import { formatKg } from "@/lib/utils";
import { toSaveInput } from "@/lib/workoutDraft";
import { api, type RouterOutputs } from "@/trpc/react";

type SavedRecord = RouterOutputs["workout"]["save"]["records"][number];

const isNetworkError = (error: unknown) =>
  !(error instanceof TRPCClientError) || !error.data;

/** "Bench press 100 kg", one per exercise, preferring the top set */
function describeRecords(records: SavedRecord[]) {
  const byExercise = new Map<string, SavedRecord>();
  for (const metric of ["topSet", "e1rm", "maxReps"] as const) {
    for (const r of records) {
      if (r.metric === metric && !byExercise.has(r.exerciseId)) {
        byExercise.set(r.exerciseId, r);
      }
    }
  }

  return [...byExercise.values()].map((r) =>
    r.metric === "maxReps"
      ? `${r.exerciseName} ${r.value} reps`
      : r.metric === "e1rm"
        ? `${r.exerciseName} ${formatKg(Math.round(r.value * 2) / 2)} ${METRIC_LABELS.e1rm}`
        : `${r.exerciseName} ${formatKg(r.value)}`,
  );
}

/**
 * Uploads a finished draft and keeps retrying while offline. Mounted in the
 * app layout so it also resumes after the app is reopened.
 */
export function DraftSync() {
  const [draft, setDraft] = useWorkoutDraft();
  const utils = api.useUtils();

  const save = api.workout.save.useMutation({
    // Paused while offline, resumed by React Query once back online
    retry: (_, error) => isNetworkError(error),
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30_000),
    onSuccess: ({ id, records }) => {
      setDraft((current) => (current?.id === id ? null : current));
      void utils.workout.invalidate();
      const prs = describeRecords(records);
      toast.success(
        prs.length > 0
          ? `Workout saved · New PR${prs.length > 1 ? "s" : ""}: ${prs.join(", ")}`
          : "Workout saved",
      );
    },
    onError: (error) => {
      // The server rejected it; hand the draft back for fixing
      setDraft((current) => current && { ...current, finishedAt: null });
      toast.error(error.message);
    },
  });

  const pendingId = draft?.finishedAt ? draft.id : null;

  // biome-ignore lint/correctness/useExhaustiveDependencies: fire once per finished draft
  useEffect(() => {
    if (!draft?.finishedAt || save.isPending) return;

    const result = toSaveInput(draft, new Date(draft.finishedAt));

    if ("error" in result) {
      setDraft({ ...draft, finishedAt: null });
      toast.error(result.error);
      return;
    }

    save.mutate(result.input);
  }, [pendingId]);

  return null;
}
