import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createDraftStore,
  DEFAULT_WRITE_DELAY,
  type DraftStore,
  replaceEqualDeep,
} from "./draftStore";

interface SetRow {
  id: string;
  weightKg: string;
}
interface Exercise {
  id: string;
  sets: SetRow[];
}
interface Draft {
  id: string;
  note: string;
  exercises: Exercise[];
}

const KEY = "magni:draft:user-1";

const draft = (): Draft => ({
  id: "w1",
  note: "",
  exercises: [
    {
      id: "e1",
      sets: [
        { id: "s1", weightKg: "60" },
        { id: "s2", weightKg: "60" },
      ],
    },
    { id: "e2", sets: [{ id: "s3", weightKg: "100" }] },
  ],
});

/** Changes one set's weight the way the editor does */
const setWeight =
  (exerciseId: string, setId: string, weightKg: string) =>
  (current: Draft | null): Draft | null =>
    current && {
      ...current,
      exercises: current.exercises.map((e) =>
        e.id === exerciseId
          ? {
              ...e,
              sets: e.sets.map((s) =>
                s.id === setId ? { ...s, weightKg } : s,
              ),
            }
          : e,
      ),
    };

class FakeStorage {
  data = new Map<string, string>();
  getItem = vi.fn((key: string) => this.data.get(key) ?? null);
  setItem = vi.fn((key: string, value: string) => {
    this.data.set(key, value);
  });
  removeItem = vi.fn((key: string) => {
    this.data.delete(key);
  });
}

/** Stand-in for the StorageEvent another tab's write fires here */
function storageEvent(key: string | null, storageArea: unknown) {
  return Object.assign(new Event("storage"), { key, storageArea });
}

describe("createDraftStore", () => {
  let storage: FakeStorage;
  let win: EventTarget;
  let doc: EventTarget & { visibilityState: DocumentVisibilityState };
  let store: DraftStore<Draft>;

  beforeEach(() => {
    vi.useFakeTimers();
    storage = new FakeStorage();
    storage.data.set(KEY, JSON.stringify(draft()));
    win = new EventTarget();
    doc = Object.assign(new EventTarget(), {
      visibilityState: "visible" as DocumentVisibilityState,
    });
    store = createDraftStore<Draft>({
      key: KEY,
      storage,
      window: win,
      document: doc,
    });
  });

  afterEach(() => {
    store.destroy();
    vi.useRealTimers();
  });

  describe("identity", () => {
    it("returns the same object on every read and parses storage once", () => {
      const first = store.get();

      expect(first).toEqual(draft());
      expect(store.get()).toBe(first);
      expect(store.get()).toBe(first);
      expect(storage.getItem).toHaveBeenCalledTimes(1);
    });

    it("keeps the reference after the write reaches storage", () => {
      store.set(setWeight("e1", "s1", "62.5"));
      const written = store.get();

      vi.advanceTimersByTime(DEFAULT_WRITE_DELAY);

      expect(storage.setItem).toHaveBeenCalledTimes(1);
      expect(store.get()).toBe(written);
    });

    it("ignores an update that changes nothing", () => {
      const before = store.get();
      const listener = vi.fn();
      store.subscribe(listener);

      store.set(structuredClone(before));
      store.set(setWeight("e1", "s1", "60"));

      expect(store.get()).toBe(before);
      expect(listener).not.toHaveBeenCalled();
      vi.runAllTimers();
      expect(storage.setItem).not.toHaveBeenCalled();
    });
  });

  describe("structural sharing", () => {
    it("copies only the path to the changed set", () => {
      const before = store.get() as Draft;

      store.set(setWeight("e1", "s2", "65"));
      const after = store.get() as Draft;

      expect(after).not.toBe(before);
      expect(after.exercises).not.toBe(before.exercises);
      expect(after.exercises[0]).not.toBe(before.exercises[0]);
      expect(after.exercises[0]?.sets[1]?.weightKg).toBe("65");
      // Untouched siblings keep their identity, so their cards can skip
      expect(after.exercises[1]).toBe(before.exercises[1]);
      expect(after.exercises[0]?.sets[0]).toBe(before.exercises[0]?.sets[0]);
    });

    it("shares unchanged parts even when the whole draft is rebuilt", () => {
      const before = store.get() as Draft;
      const rebuilt = draft();
      rebuilt.note = "Felt strong";

      store.set(rebuilt);
      const after = store.get() as Draft;

      expect(after.note).toBe("Felt strong");
      expect(after.exercises).toBe(before.exercises);
    });

    it("keeps each item's identity when a list is reordered", () => {
      const before = store.get() as Draft;

      store.set(
        (current) =>
          current &&
          structuredClone({
            ...current,
            exercises: [...current.exercises].reverse(),
          }),
      );
      const after = store.get() as Draft;

      expect(after.exercises.map((e) => e.id)).toEqual(["e2", "e1"]);
      expect(after.exercises[0]).toBe(before.exercises[1]);
      expect(after.exercises[1]).toBe(before.exercises[0]);
    });
  });

  describe("writes", () => {
    it("folds a burst of key presses into one write", () => {
      const listener = vi.fn();
      store.subscribe(listener);

      for (const weight of ["1", "10", "100", "100,", "100,5"]) {
        store.set(setWeight("e2", "s3", weight));
      }

      // Every change reaches React at once, storage only once
      expect(listener).toHaveBeenCalledTimes(5);
      expect(storage.setItem).not.toHaveBeenCalled();

      vi.advanceTimersByTime(DEFAULT_WRITE_DELAY);

      expect(storage.setItem).toHaveBeenCalledTimes(1);
      expect(JSON.parse(storage.data.get(KEY) as string)).toEqual(store.get());
    });

    it("writes at least once per delay while typing never stops", () => {
      for (let i = 0; i < 10; i++) {
        store.set(setWeight("e2", "s3", String(i)));
        vi.advanceTimersByTime(DEFAULT_WRITE_DELAY / 2);
      }

      expect(storage.setItem.mock.calls.length).toBeGreaterThanOrEqual(4);
    });

    it("removes the key when the draft is cleared", () => {
      store.set(null);
      store.flush();

      expect(storage.removeItem).toHaveBeenCalledWith(KEY);
      expect(storage.data.has(KEY)).toBe(false);
      expect(store.get()).toBeNull();
    });

    it("keeps the change in memory and retries if storage throws", () => {
      storage.setItem.mockImplementationOnce(() => {
        throw new DOMException("full", "QuotaExceededError");
      });

      store.set(setWeight("e1", "s1", "70"));
      store.flush();
      expect(storage.data.get(KEY)).not.toContain('"70"');

      store.flush();
      expect(storage.data.get(KEY)).toContain('"70"');
    });
  });

  describe("flush on hide", () => {
    it("writes the pending change when the page is hidden", () => {
      store.set(setWeight("e1", "s1", "80"));
      expect(storage.setItem).not.toHaveBeenCalled();

      doc.visibilityState = "hidden";
      doc.dispatchEvent(new Event("visibilitychange"));

      expect(storage.setItem).toHaveBeenCalledTimes(1);
      expect(storage.data.get(KEY)).toContain('"80"');
    });

    it("does not write when the page becomes visible again", () => {
      store.set(setWeight("e1", "s1", "80"));

      doc.dispatchEvent(new Event("visibilitychange"));

      expect(storage.setItem).not.toHaveBeenCalled();
    });

    it("writes the pending change on pagehide", () => {
      store.set(setWeight("e1", "s1", "82.5"));

      win.dispatchEvent(new Event("pagehide"));

      expect(storage.data.get(KEY)).toContain('"82.5"');
      // The scheduled write was folded in, not repeated
      vi.runAllTimers();
      expect(storage.setItem).toHaveBeenCalledTimes(1);
    });

    it("stops listening once destroyed", () => {
      store.destroy();
      store.set(setWeight("e1", "s1", "90"));

      win.dispatchEvent(new Event("pagehide"));

      expect(storage.data.get(KEY)).not.toContain('"90"');
    });
  });

  describe("cross-tab sync", () => {
    /** Another tab writes the draft, then the browser tells this one */
    function writeFromOtherTab(update: (current: Draft) => Draft) {
      const other = update(JSON.parse(storage.data.get(KEY) as string));
      storage.data.set(KEY, JSON.stringify(other));
      win.dispatchEvent(storageEvent(KEY, storage));
    }

    it("picks up another tab's write and notifies", () => {
      const before = store.get() as Draft;
      const listener = vi.fn();
      store.subscribe(listener);

      writeFromOtherTab((d) => setWeight("e2", "s3", "105")(d) as Draft);
      const after = store.get() as Draft;

      expect(listener).toHaveBeenCalledTimes(1);
      expect(after.exercises[1]?.sets[0]?.weightKg).toBe("105");
      // Parsed fresh, yet the untouched exercise is still the same object
      expect(after.exercises[0]).toBe(before.exercises[0]);
    });

    it("picks up a draft cleared in another tab", () => {
      store.get();
      storage.data.delete(KEY);
      win.dispatchEvent(storageEvent(KEY, storage));

      expect(store.get()).toBeNull();
    });

    it("lets the other tab's newer write win over a pending one", () => {
      store.set(setWeight("e1", "s1", "70"));

      writeFromOtherTab((d) => ({ ...d, note: "from phone" }));
      vi.runAllTimers();

      expect(store.get()?.note).toBe("from phone");
      expect(storage.setItem).not.toHaveBeenCalled();
    });

    it("ignores other keys and other storage areas", () => {
      const before = store.get();
      const listener = vi.fn();
      store.subscribe(listener);

      storage.data.set(KEY, JSON.stringify({ ...draft(), note: "x" }));
      win.dispatchEvent(storageEvent("magni:other", storage));
      win.dispatchEvent(storageEvent(KEY, new FakeStorage()));

      expect(listener).not.toHaveBeenCalled();
      expect(store.get()).toBe(before);
    });

    it("stops notifying after unsubscribing", () => {
      const listener = vi.fn();
      const unsubscribe = store.subscribe(listener);
      unsubscribe();

      writeFromOtherTab((d) => ({ ...d, note: "later" }));

      expect(listener).not.toHaveBeenCalled();
      expect(store.get()?.note).toBe("later");
    });
  });
});

describe("replaceEqualDeep", () => {
  it("returns the previous value when deeply equal", () => {
    const prev = draft();
    expect(replaceEqualDeep(prev, draft())).toBe(prev);
  });

  it("returns next itself when it already shares everything it can", () => {
    const prev = draft();
    const next = { ...prev, note: "changed" };
    expect(replaceEqualDeep(prev, next)).toBe(next);
  });

  it("treats added and removed keys as changes", () => {
    const prev: Record<string, unknown> = { a: 1, b: undefined };
    expect(replaceEqualDeep(prev, { a: 1 })).not.toBe(prev);
    expect(replaceEqualDeep({ a: 1 }, { a: 1, b: undefined })).toEqual({
      a: 1,
      b: undefined,
    });
  });

  it("replaces values of a different shape outright", () => {
    expect(replaceEqualDeep([1, 2], { 0: 1, 1: 2 })).toEqual({ 0: 1, 1: 2 });
    expect(replaceEqualDeep(null, draft())).toEqual(draft());
    expect(replaceEqualDeep(draft(), null)).toBeNull();
  });
});
