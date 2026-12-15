import { describe, expect, it } from "vitest";

import {
  limitPersistedQueries,
  matchRule,
  PERSIST_RULES,
} from "./persistedQueries";

const key = (path: string[], input?: unknown) => [
  path,
  { ...(input === undefined ? {} : { input }), type: "query" },
];

const query = (path: string[], input: unknown, dataUpdatedAt: number) => ({
  queryKey: key(path, input),
  state: { dataUpdatedAt },
});

describe("matchRule", () => {
  it("matches persisted procedures by their full path", () => {
    expect(matchRule(key(["exercise", "list"]))?.path).toEqual([
      "exercise",
      "list",
    ]);
    expect(matchRule(key(["workout", "lastPerformance"], {}))).toBeDefined();
  });

  it("does not treat a shorter or longer path as a match", () => {
    expect(matchRule(key(["exercise"]))).toBeUndefined();
    expect(matchRule(key(["exercise", "list", "extra"]))).toBeUndefined();
  });

  it("ignores everything else", () => {
    expect(matchRule(key(["workout", "history"]))).toBeUndefined();
    expect(matchRule(["not-trpc"])).toBeUndefined();
    expect(matchRule([])).toBeUndefined();
  });
});

describe("limitPersistedQueries", () => {
  const rules = [
    { path: ["exercise", "list"] },
    { path: ["workout", "lastPerformance"], limit: 2 },
  ];

  it("keeps the newest entries of a limited procedure", () => {
    const old = query(["workout", "lastPerformance"], { ids: ["a"] }, 1);
    const newer = query(["workout", "lastPerformance"], { ids: ["a", "b"] }, 2);
    const newest = query(["workout", "lastPerformance"], { ids: ["c"] }, 3);

    expect(limitPersistedQueries([newest, old, newer], rules)).toEqual([
      newest,
      newer,
    ]);
  });

  it("leaves unlimited and unknown queries alone and keeps the order", () => {
    const list = query(["exercise", "list"], undefined, 0);
    const other = query(["workout", "history"], undefined, 0);
    const last = [1, 2, 3, 4].map((t) =>
      query(["workout", "lastPerformance"], { ids: [String(t)] }, t),
    );

    expect(
      limitPersistedQueries([list, ...last, other], rules).map(
        (q) => q.state.dataUpdatedAt,
      ),
    ).toEqual([0, 3, 4, 0]);
  });

  it("caps the pile-up from a long workout with the app's own rules", () => {
    const lastPerformanceLimit = PERSIST_RULES.find(
      (rule) => rule.path[1] === "lastPerformance",
    )?.limit;
    // One entry per exercise added during the session
    const session = Array.from({ length: 12 }, (_, i) =>
      query(
        ["workout", "lastPerformance"],
        { exerciseIds: Array.from({ length: i + 1 }, (_, j) => String(j)) },
        i,
      ),
    );

    const kept = limitPersistedQueries(session);

    expect(kept).toHaveLength(lastPerformanceLimit!);
    expect(kept.at(-1)).toBe(session.at(-1));
  });

  it("returns a copy, even when nothing is dropped", () => {
    const queries = [query(["exercise", "list"], undefined, 0)];
    const result = limitPersistedQueries(queries, rules);

    expect(result).toEqual(queries);
    expect(result).not.toBe(queries);
  });
});
