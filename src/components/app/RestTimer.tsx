"use client";

import { BellIcon, TimerIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui";
import { useNotificationPermission, useRestTimer } from "@/hooks/useRestTimer";
import {
  getRemainingSeconds,
  getRemainingShare,
  isOver,
  isStale,
  REST_STEP_SECONDS,
  type RestTimer as RestTimerState,
} from "@/lib/restTimer";
import { formatClock } from "@/lib/utils";

const NOTIFICATION_TAG = "magni-rest-timer";
const VIBRATION_PATTERN = [300, 150, 300];
/** Screen readers hear this once, not every tick */
const ALMOST_OVER_SECONDS = 10;

/**
 * Compact rest countdown under the workout actions. It reads the clock on
 * every tick, so a locked phone or a reload picks up exactly where it was.
 */
export function RestTimer() {
  const t = useTranslations("restTimer");
  const { timer, adjust, stop, finish } = useRestTimer();
  const [permission, requestPermission] = useNotificationPermission();
  const now = useNow(timer !== null);
  const [endedAt, setEndedAt] = useState<number | null>(null);

  useEffect(() => {
    if (!timer) return;
    setEndedAt(null);

    const check = () => {
      const at = Date.now();
      if (!isOver(timer, at) || !finish(timer.endsAt)) return;
      // Back long after it ran out, e.g. the app was closed: stay quiet
      if (isStale(timer, at)) return;

      setEndedAt(timer.endsAt);
      alertRestOver(t("notificationTitle"), t("notificationBody"));
    };

    check();
    const id = setTimeout(check, Math.max(0, timer.endsAt - Date.now()));
    // Timers are throttled in a hidden tab; catch up as soon as it's back
    document.addEventListener("visibilitychange", check);

    return () => {
      clearTimeout(id);
      document.removeEventListener("visibilitychange", check);
    };
  }, [timer, finish, t]);

  const askForNotifications = async () => {
    if ((await requestPermission()) === "denied") toast(t("blocked"));
  };

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {timer ? liveMessage(timer, now, t) : endedAt !== null && t("over")}
      </p>
      {timer && (
        <section
          aria-label={t("label")}
          className="bg-card/90 relative flex items-center gap-1 overflow-hidden rounded-xl border py-1.5 pr-1.5 pl-3 backdrop-blur-lg"
        >
          <TimerIcon className="text-primary size-5 shrink-0" aria-hidden />
          <div className="flex min-w-0 flex-1 items-baseline gap-2 pl-1">
            <span
              role="timer"
              className="font-display text-2xl leading-none font-semibold tabular-nums"
            >
              {formatClock(getRemainingSeconds(timer, now))}
            </span>
            <span className="text-muted-foreground truncate text-xs">
              {t("rest")}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="tabular-nums"
            aria-label={t("minusLabel", { seconds: REST_STEP_SECONDS })}
            onClick={() => adjust(-REST_STEP_SECONDS)}
          >
            {t("minus", { seconds: REST_STEP_SECONDS })}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="tabular-nums"
            aria-label={t("plusLabel", { seconds: REST_STEP_SECONDS })}
            onClick={() => adjust(REST_STEP_SECONDS)}
          >
            {t("plus", { seconds: REST_STEP_SECONDS })}
          </Button>
          {permission === "default" && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("notify")}
              onClick={askForNotifications}
            >
              <BellIcon />
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            aria-label={t("skipLabel")}
            onClick={stop}
          >
            {t("skip")}
          </Button>
          <div
            aria-hidden
            className="bg-primary absolute bottom-0 left-0 h-0.5 transition-[width] duration-300 ease-linear motion-reduce:transition-none"
            style={{ width: `${getRemainingShare(timer, now) * 100}%` }}
          />
        </section>
      )}
    </>
  );
}

/**
 * What the live region says: the length when a rest starts or is adjusted,
 * one heads-up near the end, and nothing per second.
 */
function liveMessage(
  timer: RestTimerState,
  now: number,
  t: ReturnType<typeof useTranslations<"restTimer">>,
) {
  return getRemainingSeconds(timer, now) <= ALMOST_OVER_SECONDS
    ? t("almostOver")
    : t("running", { time: formatClock(Math.round(timer.durationMs / 1000)) });
}

/** The current time, refreshed a few times a second while `active` */
function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [active]);

  return now;
}

/**
 * Buzzes, and when the app isn't on screen posts a notification through the
 * service worker (Android has no page-level `new Notification`). On screen,
 * a toast is enough and doesn't pile up in the notification shade.
 */
function alertRestOver(title: string, body: string) {
  navigator.vibrate?.(VIBRATION_PATTERN);

  if (document.visibilityState === "visible") {
    toast(title, { description: body });
    return;
  }

  if (
    typeof Notification === "undefined" ||
    Notification.permission !== "granted"
  ) {
    return;
  }

  navigator.serviceWorker
    ?.getRegistration()
    .then((registration) =>
      registration?.showNotification(title, {
        body,
        // Replaces the previous one instead of stacking, and dedupes tabs
        tag: NOTIFICATION_TAG,
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
      }),
    )
    .catch(() => {});
}
