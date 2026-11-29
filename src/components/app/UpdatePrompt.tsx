"use client";

import { useSerwist } from "@serwist/turbopack/react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { toast } from "sonner";

const UPDATE_TOAST_ID = "app-update";
const CHECK_INTERVAL_MS = 60 * 60 * 1000;

/**
 * Shows a toast when a new service worker is waiting, and activates it on
 * tap. The new worker stays waiting until then, so the running page never
 * mixes old JS with new assets. The workout draft lives on the device, so
 * the reload is safe mid-workout.
 */
export function UpdatePrompt() {
  const t = useTranslations("update");
  const { serwist } = useSerwist();

  useEffect(() => {
    if (!serwist) return;

    const applyUpdate = () => {
      serwist.addEventListener("controlling", () => window.location.reload());
      serwist.messageSkipWaiting();
    };

    const showPrompt = () =>
      toast(t("available"), {
        id: UPDATE_TOAST_ID,
        description: t("description"),
        duration: Number.POSITIVE_INFINITY,
        action: { label: t("reload"), onClick: applyUpdate },
      });

    serwist.addEventListener("waiting", showPrompt);

    // A worker may already be waiting from an earlier visit
    navigator.serviceWorker?.getRegistration().then((registration) => {
      if (registration?.waiting && navigator.serviceWorker.controller) {
        showPrompt();
      }
    });

    // Installed PWAs stay open for days; check on resume and hourly
    const checkForUpdate = () => {
      if (document.visibilityState === "visible" && navigator.onLine) {
        serwist.update().catch(() => {});
      }
    };
    const interval = setInterval(checkForUpdate, CHECK_INTERVAL_MS);
    document.addEventListener("visibilitychange", checkForUpdate);

    return () => {
      serwist.removeEventListener("waiting", showPrompt);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", checkForUpdate);
    };
  }, [serwist, t]);

  return null;
}
