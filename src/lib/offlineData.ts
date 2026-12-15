import { STORAGE_PREFIX } from "@/lib/storageKeys";

/**
 * Same-origin endpoints whose responses belong to one signed-in account. The
 * service worker never caches them: offline data comes from the TanStack
 * Query persister, which is cleared with the account.
 */
const NETWORK_ONLY_PREFIXES = ["/api/trpc", "/api/auth"];

export function isNetworkOnlyPath(pathname: string) {
  return NETWORK_ONLY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Serwist names its precache `serwist-precache-v2-<scope>`. It only holds
 * build output and the `~offline` page, never account data, and keeping it is
 * what lets the installed app start offline.
 */
export function isPrecacheName(cacheName: string) {
  return cacheName.startsWith("serwist-precache");
}

/**
 * Deletes every service worker cache except the precache: authenticated HTML
 * and RSC payloads (name, email, history), the cross-origin avatar and
 * anything a future runtime cache adds. Runs from the page, so it works even
 * when no worker controls it yet. Returns the names it deleted.
 */
export async function clearRuntimeCaches(
  cacheStorage: CacheStorage | undefined = globalThis.caches,
) {
  if (!cacheStorage) return [];

  try {
    const names = (await cacheStorage.keys()).filter(
      (name) => !isPrecacheName(name),
    );
    await Promise.all(names.map((name) => cacheStorage.delete(name)));
    return names;
  } catch {
    // Cache Storage can be unavailable, e.g. in some private modes
    return [];
  }
}

const ACCOUNT_KEY = `${STORAGE_PREFIX}account`;
/** Stored by a sign-out, which already cleared everything */
const SIGNED_OUT = "";

/**
 * What a sign-in found on this device:
 * - `none`: the same account, or the first one after a clean sign-out
 * - `unknown`: no record, i.e. a fresh install or caches written before this
 *   check existed, which may hold anyone's pages
 * - `switched`: another account signed in without signing out (e.g. its
 *   session expired), so its cached pages and queries are still here
 */
export type AccountChange = "none" | "unknown" | "switched";

export function rememberAccount(
  userId: string,
  storage: Storage = globalThis.localStorage,
): AccountChange {
  try {
    const previous = storage.getItem(ACCOUNT_KEY);
    if (previous === userId) return "none";
    storage.setItem(ACCOUNT_KEY, userId);
    if (previous === SIGNED_OUT) return "none";
    return previous === null ? "unknown" : "switched";
  } catch {
    // Without storage we can't tell, so assume the worst that is still cheap
    return "unknown";
  }
}

/** Call after a sign-out has cleared the caches and persisted queries */
export function forgetAccount(storage: Storage = globalThis.localStorage) {
  try {
    storage.setItem(ACCOUNT_KEY, SIGNED_OUT);
  } catch {
    // Storage can be blocked, e.g. in some private modes
  }
}
