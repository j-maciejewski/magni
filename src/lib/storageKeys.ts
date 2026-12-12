/** Prefix for everything the app keeps in localStorage */
export const STORAGE_PREFIX = "magni:";

/** Prefix used before the rename to Magni */
const LEGACY_PREFIX = "barbell-log:";

/**
 * Moves data saved under the old name, like an unsynced workout draft, to the
 * new keys. Keeps the newer value if both exist. Safe to run on every load.
 */
export function migrateStorageKeys(storage: Storage) {
  try {
    const legacyKeys = Object.keys(storage).filter((key) =>
      key.startsWith(LEGACY_PREFIX),
    );

    for (const legacyKey of legacyKeys) {
      const key = STORAGE_PREFIX + legacyKey.slice(LEGACY_PREFIX.length);
      const value = storage.getItem(legacyKey);
      if (value !== null && storage.getItem(key) === null) {
        storage.setItem(key, value);
      }
      storage.removeItem(legacyKey);
    }
  } catch {
    // Storage can be blocked, e.g. in some private modes
  }
}
