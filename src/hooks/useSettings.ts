import { useCallback, useSyncExternalStore } from "react";

import { DEFAULT_BAR_KG, STANDARD_PLATES_KG } from "@/lib/plates";
import { DEFAULT_REST_SECONDS } from "@/lib/restTimer";
import { STORAGE_PREFIX } from "@/lib/storageKeys";

export interface Settings {
  /** Pick muscle groups for a workout and get next-exercise suggestions */
  focusSuggestions: boolean;
  /** Nudge to switch muscle group after back-to-back exercises for one */
  muscleBreakHints: boolean;
  /** Rest countdown started after each set is ticked off; 0 turns it off */
  restSeconds: number;
  /** Empty bar the plate calculator loads onto */
  barKg: number;
  /** Plates in the gym, heaviest first, for the plate calculator */
  platesKg: number[];
}

const DEFAULTS: Settings = {
  focusSuggestions: true,
  muscleBreakHints: true,
  restSeconds: DEFAULT_REST_SECONDS,
  barKg: DEFAULT_BAR_KG,
  platesKg: [...STANDARD_PLATES_KG],
};

/** Hand-edited or older stored values fall back to the defaults */
function sanitize(stored: Partial<Settings>): Settings {
  const settings = { ...DEFAULTS, ...stored };
  const isWeight = (n: unknown) =>
    typeof n === "number" && Number.isFinite(n) && n >= 0;

  if (!isWeight(settings.restSeconds))
    settings.restSeconds = DEFAULTS.restSeconds;
  if (!isWeight(settings.barKg)) settings.barKg = DEFAULTS.barKg;
  if (
    !Array.isArray(settings.platesKg) ||
    !settings.platesKg.every((plate) => isWeight(plate) && plate > 0)
  ) {
    settings.platesKg = DEFAULTS.platesKg;
  }

  return settings;
}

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
    cache = { raw, settings: sanitize(stored) };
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
