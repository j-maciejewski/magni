import { useCallback, useEffect, useSyncExternalStore } from "react";

import { useSessionUser } from "@/context";
import { STORAGE_PREFIX } from "@/lib/storageKeys";
import type { WorkoutDraft } from "@/lib/workoutDraft";

const listeners = new Set<() => void>();
let cache: { raw: string | null; draft: WorkoutDraft | null } = {
  raw: null,
  draft: null,
};

const getKey = (userId: string) => `${STORAGE_PREFIX}draft:${userId}`;
// Drafts saved under the first name, before Barbell Log
const getLegacyKey = (userId: string) => `gym-log:draft:${userId}`;

function migrateLegacyDraft(userId: string) {
  const legacyKey = getLegacyKey(userId);
  const raw = localStorage.getItem(legacyKey);
  if (raw === null) return;

  if (localStorage.getItem(getKey(userId)) === null) {
    localStorage.setItem(getKey(userId), raw);
  }
  localStorage.removeItem(legacyKey);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keeps two open tabs in step
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(key: string) {
  const raw = localStorage.getItem(key);
  if (raw !== cache.raw) {
    cache = { raw, draft: raw ? (JSON.parse(raw) as WorkoutDraft) : null };
  }
  return cache.draft;
}

/**
 * The workout in progress, kept in localStorage so a dead zone at the gym or
 * a closed tab never loses a set.
 */
export function useWorkoutDraft() {
  const { id: userId } = useSessionUser();
  const key = getKey(userId);

  useEffect(() => {
    migrateLegacyDraft(userId);
    for (const listener of listeners) listener();
  }, [userId]);

  const draft = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );

  const setDraft = useCallback(
    (
      next:
        | WorkoutDraft
        | null
        | ((current: WorkoutDraft | null) => WorkoutDraft | null),
    ) => {
      const value = typeof next === "function" ? next(read(key)) : next;

      if (value) localStorage.setItem(key, JSON.stringify(value));
      else localStorage.removeItem(key);

      for (const listener of listeners) listener();
    },
    [key],
  );

  return [draft, setDraft] as const;
}
