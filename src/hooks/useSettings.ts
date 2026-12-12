import { useCallback, useSyncExternalStore } from "react";

import { STORAGE_PREFIX } from "@/lib/storageKeys";

export interface Settings {
  /** Pick muscle groups for a workout and get next-exercise suggestions */
  focusSuggestions: boolean;
  /** Nudge to switch muscle group after back-to-back exercises for one */
  muscleBreakHints: boolean;
}

const DEFAULTS: Settings = {
  focusSuggestions: true,
  muscleBreakHints: true,
};

const KEY = `${STORAGE_PREFIX}settings`;
const listeners = new Set<() => void>();
let cache: { raw: string | null; settings: Settings } = {
  raw: null,
  settings: DEFAULTS,
};

function subscribe(listener: () => void) {
  listeners.add(listener);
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

  if (raw !== cache.raw) {
    let stored: Partial<Settings> = {};
    try {
      stored = raw ? JSON.parse(raw) : {};
    } catch {}
    cache = { raw, settings: { ...DEFAULTS, ...stored } };
  }

  return cache.settings;
}

/** Preferences kept on this device */
export function useSettings() {
  const settings = useSyncExternalStore(subscribe, read, () => DEFAULTS);

  const update = useCallback((patch: Partial<Settings>) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...read(), ...patch }));
    } catch {}
    for (const listener of listeners) listener();
  }, []);

  return [settings, update] as const;
}
