/**
 * Which tRPC queries are kept in localStorage for offline use, and how many of
 * each. tRPC query keys look like `[["exercise", "list"], { input, type }]`.
 */

/**
 * Persisted data with any other buster is dropped on load. Bump it whenever
 * the output of a persisted procedure changes shape, so an old cache can't
 * hydrate into components that expect the new one.
 *
 * Deliberately not the build id: the update prompt lets people reload
 * mid-workout, maybe without signal, and a per-deploy buster would throw the
 * offline exercise list away at exactly that moment.
 */
export const PERSIST_BUSTER = "2";

interface PersistRule {
  /** tRPC procedure path, e.g. `["exercise", "list"]` */
  path: readonly string[];
  /** Keep only the most recently updated entries (one per distinct input) */
  limit?: number;
}

/** Queries the workout and exercise screens need when opened without signal */
export const PERSIST_RULES: readonly PersistRule[] = [
  { path: ["exercise", "list"] },
  { path: ["exercise", "byIds"], limit: 5 },
  // Clips and MuscleWiki link for tutorial cards opened before
  { path: ["exercise", "byId"], limit: 30 },
  // Keyed by the workout's exercise ids, so every added exercise made a new
  // entry that lingered for the whole persist max age
  { path: ["workout", "lastPerformance"], limit: 3 },
];

type QueryKey = readonly unknown[];

const procedurePath = (queryKey: QueryKey) =>
  Array.isArray(queryKey[0]) ? (queryKey[0] as unknown[]) : [];

export const matchRule = (
  queryKey: QueryKey,
  rules: readonly PersistRule[] = PERSIST_RULES,
) => {
  const path = procedurePath(queryKey);
  return rules.find(
    (rule) =>
      rule.path.length === path.length &&
      rule.path.every((part, i) => path[i] === part),
  );
};

/** The slice of a dehydrated query this module reads */
interface PersistedQuery {
  queryKey: QueryKey;
  state: { dataUpdatedAt: number };
}

/**
 * Drops the oldest entries of every rule that has a `limit`, keeping the rest
 * in their original order. Queries no rule covers are left alone.
 */
export function limitPersistedQueries<T extends PersistedQuery>(
  queries: readonly T[],
  rules: readonly PersistRule[] = PERSIST_RULES,
): T[] {
  const byRule = new Map<PersistRule, T[]>();
  for (const query of queries) {
    const rule = matchRule(query.queryKey, rules);
    if (!rule?.limit) continue;
    byRule.set(rule, [...(byRule.get(rule) ?? []), query]);
  }

  const dropped = new Set<T>();
  for (const [rule, matches] of byRule) {
    const newestFirst = [...matches].sort(
      (a, b) => b.state.dataUpdatedAt - a.state.dataUpdatedAt,
    );
    for (const query of newestFirst.slice(rule.limit)) dropped.add(query);
  }

  return queries.filter((query) => !dropped.has(query));
}
