import { useCallback, useEffect, useSyncExternalStore } from "react";

import { useSessionUser } from "@/context";
import {
  createDraftStore,
  type DraftStore,
  type DraftUpdate,
} from "@/lib/draftStore";
import { STORAGE_PREFIX } from "@/lib/storageKeys";
import type { WorkoutDraft } from "@/lib/workoutDraft";

export type SetWorkoutDraft = (next: DraftUpdate<WorkoutDraft>) => void;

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

/** One store per storage key, shared by every component reading the draft */
const stores = new Map<string, DraftStore<WorkoutDraft>>();

/** Browser only: called from effects, event handlers and store callbacks */
function getStore(key: string) {
  let store = stores.get(key);
  if (!store) {
    store = createDraftStore<WorkoutDraft>({
      key,
      storage: localStorage,
      window,
      document,
    });
    stores.set(key, store);
  }
  return store;
}

const selectDraft = (draft: WorkoutDraft | null) => draft;

/**
 * The workout in progress, kept in localStorage so a dead zone at the gym or
 * a closed tab never loses a set.
 *
 * Pass `select` to re-render only when part of the draft changes; it must
 * return a primitive or a reference taken from the draft. `getDraft` reads
 * the latest draft without subscribing to it.
 */
export function useWorkoutDraft(): readonly [
  WorkoutDraft | null,
  SetWorkoutDraft,
  () => WorkoutDraft | null,
];
export function useWorkoutDraft<S>(
  select: (draft: WorkoutDraft | null) => S,
): readonly [S, SetWorkoutDraft, () => WorkoutDraft | null];
export function useWorkoutDraft<S>(
  select: (draft: WorkoutDraft | null) => S = selectDraft as never,
) {
  const { id: userId } = useSessionUser();
  const key = getKey(userId);

  useEffect(() => {
    const store = getStore(key);
    store.flush();
    migrateLegacyDraft(userId);
    store.reload();
  }, [key, userId]);

  const subscribe = useCallback(
    (listener: () => void) => getStore(key).subscribe(listener),
    [key],
  );

  const selected = useSyncExternalStore(
    subscribe,
    () => select(getStore(key).get()),
    () => select(null),
  );

  const setDraft: SetWorkoutDraft = useCallback(
    (next) => getStore(key).set(next),
    [key],
  );

  const getDraft = useCallback(() => getStore(key).get(), [key]);

  return [selected, setDraft, getDraft] as const;
}
