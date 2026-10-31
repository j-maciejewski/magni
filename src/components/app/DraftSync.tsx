"use client";

import { TRPCClientError } from "@trpc/client";
import { useEffect } from "react";
import { toast } from "sonner";

import { useWorkoutDraft } from "@/hooks";
import { toSaveInput } from "@/lib/workoutDraft";
import { api } from "@/trpc/react";

const isNetworkError = (error: unknown) =>
  !(error instanceof TRPCClientError) || !error.data;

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
    onSuccess: ({ id }) => {
      setDraft((current) => (current?.id === id ? null : current));
      void utils.workout.invalidate();
      toast.success("Workout saved");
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
