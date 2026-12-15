import { cacheNames } from "serwist";
import { describe, expect, it } from "vitest";

import {
  clearRuntimeCaches,
  forgetAccount,
  isNetworkOnlyPath,
  isPrecacheName,
  rememberAccount,
} from "./offlineData";

class MemoryStorage implements Storage {
  #items = new Map<string, string>();
  get length() {
    return this.#items.size;
  }
  clear() {
    this.#items.clear();
  }
  getItem(key: string) {
    return this.#items.get(key) ?? null;
  }
  key(index: number) {
    return [...this.#items.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.#items.delete(key);
  }
  setItem(key: string, value: string) {
    this.#items.set(key, value);
  }
}

/** Only the two methods clearRuntimeCaches uses */
function fakeCacheStorage(names: string[]) {
  const live = new Set(names);
  const storage = {
    keys: async () => [...live],
    delete: async (name: string) => live.delete(name),
  } as unknown as CacheStorage;
  return { storage, live };
}

// What a production build creates at https://example.test/ (see
// @serwist/turbopack defaultCache and serwist cacheNames)
const SCOPE = "https://example.test/";
const PRECACHE = `serwist-precache-v2-${SCOPE}`;
const RUNTIME_CACHES = [
  "pages",
  "pages-rsc",
  "pages-rsc-prefetch",
  "apis",
  "others",
  "cross-origin",
  "next-static-js-assets",
  "static-image-assets",
];

describe("isNetworkOnlyPath", () => {
  it.each([
    "/api/trpc",
    "/api/trpc/workout.list",
    "/api/trpc/workout.byId,workout.list",
    "/api/auth/get-session",
    "/api/auth/sign-out",
  ])("bypasses the cache for %s", (path) => {
    expect(isNetworkOnlyPath(path)).toBe(true);
  });

  it.each([
    "/",
    "/history",
    "/~offline",
    "/api/trpcx",
    "/api/authority",
    "/_next/static/chunks/main.js",
    "/s/abc",
  ])("leaves %s to the default rules", (path) => {
    expect(isNetworkOnlyPath(path)).toBe(false);
  });
});

describe("isPrecacheName", () => {
  it("matches the name serwist actually uses", () => {
    // Fails if a serwist upgrade renames the precache, which would make
    // clearRuntimeCaches delete the offline app shell
    expect(isPrecacheName(cacheNames.precache)).toBe(true);
    expect(isPrecacheName(PRECACHE)).toBe(true);
  });

  it("does not match runtime caches", () => {
    for (const name of RUNTIME_CACHES) expect(isPrecacheName(name)).toBe(false);
  });
});

describe("clearRuntimeCaches", () => {
  it("deletes every cache except the precache", async () => {
    const { storage, live } = fakeCacheStorage([PRECACHE, ...RUNTIME_CACHES]);

    const deleted = await clearRuntimeCaches(storage);

    expect(deleted.sort()).toEqual([...RUNTIME_CACHES].sort());
    expect([...live]).toEqual([PRECACHE]);
  });

  it("does nothing without Cache Storage", async () => {
    expect(await clearRuntimeCaches(undefined)).toEqual([]);
  });

  it("swallows Cache Storage errors", async () => {
    const storage = {
      keys: () => Promise.reject(new DOMException("blocked", "SecurityError")),
    } as unknown as CacheStorage;

    expect(await clearRuntimeCaches(storage)).toEqual([]);
  });
});

describe("rememberAccount", () => {
  it("reports an unknown device on first run", () => {
    expect(rememberAccount("user-a", new MemoryStorage())).toBe("unknown");
  });

  it("reports nothing for the same account", () => {
    const storage = new MemoryStorage();
    rememberAccount("user-a", storage);

    expect(rememberAccount("user-a", storage)).toBe("none");
  });

  it("reports a switch when another account signs in over the first", () => {
    const storage = new MemoryStorage();
    rememberAccount("user-a", storage);

    expect(rememberAccount("user-b", storage)).toBe("switched");
    expect(rememberAccount("user-b", storage)).toBe("none");
  });

  it("reports nothing after a sign-out, which already cleared the caches", () => {
    const storage = new MemoryStorage();
    rememberAccount("user-a", storage);
    forgetAccount(storage);

    expect(rememberAccount("user-b", storage)).toBe("none");
    expect(rememberAccount("user-a", storage)).toBe("switched");
  });

  it("assumes an unknown device when storage is blocked", () => {
    const storage = new MemoryStorage();
    storage.getItem = () => {
      throw new DOMException("blocked", "SecurityError");
    };

    expect(rememberAccount("user-a", storage)).toBe("unknown");
  });
});
