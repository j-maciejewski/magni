import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { getSharedWorkoutPath } from "@/config";
import { api, type RouterOutputs } from "@/trpc/react";

import { useErrorMessage } from "./useLocalized";

type Workout = RouterOutputs["workout"]["byId"];

/**
 * Shares a link to the workout's public page, creating it on first use. Goes
 * through the system share sheet, or the clipboard where that's missing.
 */
export function useShareWorkout() {
  const t = useTranslations("share");
  const errorMessage = useErrorMessage();
  const utils = api.useUtils();
  const create = api.workout.share.useMutation({
    onSuccess: () => utils.workout.byId.invalidate(),
  });
  const revoke = api.workout.unshare.useMutation({
    onSuccess: () => {
      void utils.workout.byId.invalidate();
      toast.success(t("stopped"));
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const send = async (url: string) => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: t("linkTitle"), url });
        return;
      } catch (error) {
        if (error instanceof DOMException) {
          // Closing the share sheet isn't a failure
          if (error.name === "AbortError") return;
          // Safari drops the tap once the link took a round trip to create
          if (error.name === "NotAllowedError") {
            toast.success(t("linkReady"), {
              action: { label: t("share"), onClick: () => void send(url) },
            });
            return;
          }
        }
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("copied"));
    } catch {
      toast.error(t("failed"));
    }
  };

  const share = async (workout: Pick<Workout, "id" | "shareId">) => {
    let shareId = workout.shareId;

    if (!shareId) {
      try {
        ({ shareId } = await create.mutateAsync({ id: workout.id }));
      } catch (error) {
        toast.error(errorMessage(error));
        return;
      }
    }

    await send(new URL(getSharedWorkoutPath(shareId), location.origin).href);
  };

  return {
    share,
    unshare: (id: string) => revoke.mutate({ id }),
    isPending: create.isPending || revoke.isPending,
  };
}
