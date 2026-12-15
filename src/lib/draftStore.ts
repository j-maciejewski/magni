/**
 * An in-memory copy of a JSON value kept in Web Storage, built for typing
 * into it on every key press.
 *
 * - `get` returns the same reference until the value really changes, so
 *   `useSyncExternalStore` and React Compiler memoisation can bail out.
 * - Every update is structurally shared with the previous value: objects
 *   and arrays that didn't change keep their identity, however the update
 *   was built.
 * - Writes are batched: the first change schedules one `setItem` a short
 *   moment later, so typing doesn't serialise the whole value on each key.
 *   Hiding or leaving the page flushes it straight away.
 * - Other tabs stay in step through the `storage` event.
 */

export type DraftUpdate<T> = T | null | ((current: T | null) => T | null);

export interface DraftStore<T> {
  /** Same reference on every call until the value changes */
  get: () => T | null;
  set: (next: DraftUpdate<T>) => void;
  subscribe: (listener: () => void) => () => void;
  /** Writes a pending change to storage now */
  flush: () => void;
  /** Picks up a value written to storage behind the store's back */
  reload: () => void;
  /** Flushes and stops listening to the page; for tests and teardown */
  destroy: () => void;
}

export interface DraftStoreOptions {
  key: string;
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  /** Receives `storage` and `pagehide`; the window in the browser */
  window: Pick<EventTarget, "addEventListener" | "removeEventListener">;
  /** Receives `visibilitychange`; the document in the browser */
  document: Pick<EventTarget, "addEventListener" | "removeEventListener"> & {
    readonly visibilityState: DocumentVisibilityState;
  };
  /** How long changes are gathered before one write, in ms */
  writeDelay?: number;
}

/**
 * Short enough that a crash loses at most a fraction of a second of typing,
 * long enough to fold a burst of key presses into one write
 */
export const DEFAULT_WRITE_DELAY = 250;

export function createDraftStore<T>({
  key,
  storage,
  window,
  document,
  writeDelay = DEFAULT_WRITE_DELAY,
}: DraftStoreOptions): DraftStore<T> {
  const listeners = new Set<() => void>();
  let loaded = false;
  let value: T | null = null;
  /** What storage holds, as far as this store knows */
  let raw: string | null = null;
  let dirty = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const parse = (text: string | null) =>
    text === null ? null : (JSON.parse(text) as T);

  const emit = () => {
    for (const listener of [...listeners]) listener();
  };

  const load = () => {
    if (loaded) return;
    loaded = true;
    raw = storage.getItem(key);
    value = parse(raw);
  };

  const cancelWrite = () => {
    clearTimeout(timer);
    timer = undefined;
  };

  const get = () => {
    load();
    return value;
  };

  const flush = () => {
    cancelWrite();
    if (!dirty) return;

    const text = value === null ? null : JSON.stringify(value);
    try {
      if (text === null) storage.removeItem(key);
      else storage.setItem(key, text);
    } catch {
      // Full or blocked storage: keep the change in memory, retry on the next
      return;
    }
    raw = text;
    dirty = false;
  };

  const set = (next: DraftUpdate<T>) => {
    const current = get();
    const resolved =
      typeof next === "function"
        ? (next as (current: T | null) => T | null)(current)
        : next;
    const shared = replaceEqualDeep(current, resolved);
    if (shared === current) return;

    value = shared;
    dirty = true;
    timer ??= setTimeout(flush, writeDelay);
    emit();
  };

  const reload = () => {
    load();
    const text = storage.getItem(key);
    if (text === raw && !dirty) return;

    // What's in storage is newer than a change still waiting here
    cancelWrite();
    dirty = false;
    raw = text;

    const shared = replaceEqualDeep(value, parse(text));
    if (shared === value) return;
    value = shared;
    emit();
  };

  const onStorage = (event: Event) => {
    const { key: changed, storageArea } = event as StorageEvent;
    if (storageArea && storageArea !== storage) return;
    // A null key means the whole storage was cleared
    if (changed === key || changed === null) reload();
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") flush();
  };

  window.addEventListener("storage", onStorage);
  // Mobile browsers may never fire unload; these are the last safe moments
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", onVisibilityChange);

  return {
    get,
    set,
    flush,
    reload,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    destroy: () => {
      flush();
      listeners.clear();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    },
  };
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" &&
  value !== null &&
  Object.getPrototypeOf(value) === Object.prototype;

const getId = (value: unknown) =>
  isPlainObject(value) && typeof value.id === "string" ? value.id : undefined;

/**
 * Returns `next`, reusing every part of `prev` that is deeply equal to it.
 * If nothing changed it returns `prev` itself. Array items with an `id` are
 * matched by it, so reordering keeps each item's identity.
 */
export function replaceEqualDeep<T>(prev: unknown, next: T): T {
  if (Object.is(prev, next)) return next;

  if (Array.isArray(prev) && Array.isArray(next)) {
    const byId = new Map<string, unknown>();
    for (const item of prev) {
      const id = getId(item);
      if (id !== undefined) byId.set(id, item);
    }

    let samePrev = prev.length === next.length;
    let sameNext = true;
    const copy = next.map((item, index) => {
      const id = getId(item);
      const match =
        id !== undefined && byId.has(id) ? byId.get(id) : prev[index];
      const shared = replaceEqualDeep(match, item);
      if (shared !== prev[index]) samePrev = false;
      if (shared !== item) sameNext = false;
      return shared;
    });

    if (samePrev) return prev as T;
    return sameNext ? next : (copy as T);
  }

  if (isPlainObject(prev) && isPlainObject(next)) {
    const nextKeys = Object.keys(next);
    let samePrev = Object.keys(prev).length === nextKeys.length;
    let sameNext = true;
    const copy: Record<string, unknown> = {};

    for (const key of nextKeys) {
      const shared = replaceEqualDeep(prev[key], next[key]);
      if (shared !== prev[key] || !(key in prev)) samePrev = false;
      if (shared !== next[key]) sameNext = false;
      copy[key] = shared;
    }

    if (samePrev) return prev as T;
    return sameNext ? next : (copy as T);
  }

  return next;
}
