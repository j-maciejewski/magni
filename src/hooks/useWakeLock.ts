import { useEffect } from "react";

/** Keeps the screen on while `active`, where the browser supports it */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;

    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const request = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const lock = await navigator.wakeLock.request("screen");
        if (cancelled) lock.release().catch(() => {});
        else sentinel = lock;
      } catch {
        // Denied, e.g. on low battery
      }
    };

    // The browser drops the lock whenever the page is hidden
    const onVisibilityChange = () => {
      if (!sentinel || sentinel.released) request();
    };

    request();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      sentinel?.release().catch(() => {});
    };
  }, [active]);
}
