import { useCallback, useSyncExternalStore } from "react";

import { useSessionUser } from "@/context";
import { STORAGE_PREFIX } from "@/lib/storageKeys";

const listeners = new Set<() => void>();

const getKey = (userId: string) => `${STORAGE_PREFIX}finished:${userId}`;

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/**
 * Id of the workout that was just saved, so the workout screen can offer to
 * share it. Kept until dismissed or a new workout starts, even if the save
 * finished while the app was closed.
 */
export function useFinishedWorkout() {
  const { id: userId } = useSessionUser();
  const key = getKey(userId);

  const id = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  );

  const setId = useCallback(
    (next: string | null) => {
      if (next) localStorage.setItem(key, next);
      else localStorage.removeItem(key);

      for (const listener of listeners) listener();
    },
    [key],
  );

  return [id, setId] as const;
}
