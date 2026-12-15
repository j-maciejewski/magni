import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { routine } from "@/server/db/schema";

import {
  builtInExercises,
  cleanupTestUsers,
  createTestUser,
  db,
  hasDatabase,
  routineDraft,
} from "./harness";

const countRoutineRows = async (id: string) => {
  const row = await db.query.routine.findFirst({
    where: eq(routine.id, id),
    with: { exercises: true },
  });
  return { routines: row ? 1 : 0, exercises: row?.exercises.length ?? 0 };
};

describe.skipIf(!hasDatabase)("routine router on Postgres", () => {
  let ex: Awaited<ReturnType<typeof builtInExercises>>;

  beforeAll(async () => {
    ex = await builtInExercises();
  });

  afterAll(cleanupTestUsers);

  it("is idempotent when the same routine saves twice", async () => {
    const { caller } = await createTestUser();
    const draft = routineDraft([ex.barbell, ex.other]);

    await caller.routine.save(draft);
    const before = await caller.routine.list();
    await caller.routine.save(draft);
    const after = await caller.routine.list();

    expect(after).toEqual(
      before.map((r, i) => ({ ...r, updatedAt: after[i]!.updatedAt })),
    );
    expect(await countRoutineRows(draft.id)).toEqual({
      routines: 1,
      exercises: 2,
    });
  });

  it("serialises concurrent saves into one routine", async () => {
    const { caller } = await createTestUser();

    for (let round = 0; round < 5; round++) {
      const draft = routineDraft([ex.barbell, ex.other, ex.bodyweight]);
      const results = await Promise.allSettled(
        Array.from({ length: 6 }, () => caller.routine.save(draft)),
      );

      expect(results.filter((r) => r.status === "rejected")).toEqual([]);
      expect(await countRoutineRows(draft.id)).toEqual({
        routines: 1,
        exercises: 3,
      });
    }
  });

  it("rolls the routine back when an exercise is unknown", async () => {
    const { caller } = await createTestUser();
    const draft = routineDraft([ex.barbell, crypto.randomUUID()]);

    await expect(caller.routine.save(draft)).rejects.toMatchObject({
      code: "BAD_REQUEST",
      message: "UNKNOWN_EXERCISE",
    });
    expect(await countRoutineRows(draft.id)).toEqual({
      routines: 0,
      exercises: 0,
    });
  });
});
