import { describe, expect, it } from "vitest";

import { migrateStorageKeys } from "./storageKeys";

/** Minimal in-memory Storage whose keys show up in Object.keys like the real one */
function createStorage(entries: Record<string, string>): Storage {
  const data: Record<string, string> = { ...entries };
  return new Proxy(data, {
    get: (target, prop) => {
      switch (prop) {
        case "getItem":
          return (key: string) => target[key] ?? null;
        case "setItem":
          return (key: string, value: string) => {
            target[key] = value;
          };
        case "removeItem":
          return (key: string) => {
            delete target[key];
          };
        default:
          return target[prop as string];
      }
    },
  }) as unknown as Storage;
}

describe("migrateStorageKeys", () => {
  it("moves old keys to the new prefix", () => {
    const storage = createStorage({
      "barbell-log:draft:u1": '{"id":"w1"}',
      "barbell-log:settings": "{}",
      unrelated: "x",
    });

    migrateStorageKeys(storage);

    expect({ ...storage }).toEqual({
      "magni:draft:u1": '{"id":"w1"}',
      "magni:settings": "{}",
      unrelated: "x",
    });
  });

  it("keeps the newer value when both keys exist", () => {
    const storage = createStorage({
      "barbell-log:draft:u1": "old",
      "magni:draft:u1": "new",
    });

    migrateStorageKeys(storage);

    expect({ ...storage }).toEqual({ "magni:draft:u1": "new" });
  });
});
