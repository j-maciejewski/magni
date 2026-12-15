import { useCallback, useSyncExternalStore } from "react";

import {
  adjustRest,
  parseRestTimer,
  type RestTimer,
  startRest,
} from "@/lib/restTimer";
import { STORAGE_PREFIX } from "@/lib/storageKeys";

const KEY = `${STORAGE_PREFIX}rest-timer`;
const listeners = new Set<() => void>();
let cache: { raw: string | null; timer: RestTimer | null } = {
  raw: null,
  timer: null,
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keeps two open tabs in step
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read() {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {}

  if (raw !== cache.raw) cache = { raw, timer: parseRestTimer(raw) };
  return cache.timer;
}

function write(timer: RestTimer | null) {
  try {
    if (timer) localStorage.setItem(KEY, JSON.stringify(timer));
    else localStorage.removeItem(KEY);
  } catch {}
  for (const listener of listeners) listener();
}

/**
 * The rest countdown, stored as its end time on this device so it survives
 * the phone locking, the tab being throttled and reloads.
 */
export function useRestTimer() {
  const timer = useSyncExternalStore(subscribe, read, () => null);

  const start = useCallback(
    (seconds: number) => write(startRest(seconds, Date.now())),
    [],
  );

  const adjust = useCallback((seconds: number) => {
    const current = read();
    if (current) write(adjustRest(current, seconds, Date.now()));
  }, []);

  const stop = useCallback(() => {
    if (read()) write(null);
  }, []);

  /**
   * Clears the timer that ran out. False when it's already gone or was
   * replaced, e.g. by another tab, so only one place raises the alarm.
   */
  const finish = useCallback((endsAt: number) => {
    if (read()?.endsAt !== endsAt) return false;
    write(null);
    return true;
  }, []);

  return { timer, start, adjust, stop, finish };
}

export type NotificationAccess = NotificationPermission | "unsupported";

const permissionListeners = new Set<() => void>();

function readPermission(): NotificationAccess {
  // Notifications go through the service worker, which Android requires
  if (typeof Notification === "undefined" || !("serviceWorker" in navigator)) {
    return "unsupported";
  }
  return Notification.permission;
}

function subscribePermission(listener: () => void) {
  permissionListeners.add(listener);
  // Picks up a change made in the browser's site settings
  let status: PermissionStatus | null = null;
  let cancelled = false;
  navigator.permissions
    ?.query({ name: "notifications" })
    .then((result) => {
      if (cancelled) return;
      status = result;
      status.addEventListener("change", listener);
    })
    .catch(() => {});

  return () => {
    cancelled = true;
    permissionListeners.delete(listener);
    status?.removeEventListener("change", listener);
  };
}

/** Notification permission, asked for only when the user opts in */
export function useNotificationPermission() {
  const permission = useSyncExternalStore(
    subscribePermission,
    readPermission,
    (): NotificationAccess => "unsupported",
  );

  const request = useCallback(async () => {
    if (readPermission() === "default") {
      try {
        await Notification.requestPermission();
      } catch {}
      for (const listener of permissionListeners) listener();
    }
    return readPermission();
  }, []);

  return [permission, request] as const;
}
