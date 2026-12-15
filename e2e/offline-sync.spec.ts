import { expect, test } from "@playwright/test";

import { clearHistory, getWorkouts } from "./db";
import { TEST_USER } from "./env";
import {
  addExercise,
  logSet,
  primeOfflineCache,
  startWorkout,
} from "./helpers";

test.beforeEach(() => clearHistory(TEST_USER.id));

/**
 * The promise on the login screen: a dead zone in the gym never loses a set,
 * and coming back online uploads the workout once, not once per retry.
 */
test("logs sets offline, survives a reload, and syncs exactly once", async ({
  page,
  context,
}) => {
  await primeOfflineCache(page);
  await startWorkout(page);
  await addExercise(page, "Bench Press");
  await logSet(page, 1, { weightKg: 80, reps: 5 });

  // Generated on the device; the server stores the workout under this id
  const draftId = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null")?.id as string,
    `magni:draft:${TEST_USER.id}`,
  );
  expect(draftId).toBeTruthy();

  await test.step("go offline and keep logging", async () => {
    await context.setOffline(true);
    await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
    await logSet(page, 2, { weightKg: 80, reps: 5 });
    await logSet(page, 3, { weightKg: 80, reps: 4 });
  });

  await test.step("reload while offline: the shell loads from the service worker", async () => {
    const response = await page.reload();
    expect(response?.fromServiceWorker()).toBe(true);
    await expect(
      page.getByRole("button", { name: "Finish workout" }),
    ).toBeVisible();
    await expect(page.getByText("You're offline")).toBeHidden();
    await expect(page.getByRole("textbox", { name: "Set 3 reps" })).toHaveValue(
      "4",
    );
    await expect(page.getByText("3/3")).toBeVisible();
  });

  await test.step("finish offline: queued on the device, nothing on the server", async () => {
    await page.getByRole("button", { name: "Finish workout" }).click();
    await expect(
      page.getByRole("heading", { name: "Waiting for a connection" }),
    ).toBeVisible();
    expect(await getWorkouts(TEST_USER.id)).toHaveLength(0);
  });

  await test.step("reconnect: it uploads on its own", async () => {
    await context.setOffline(false);
    await expect(page.getByText(/^Workout saved/)).toBeVisible({
      timeout: 30_000,
    });
  });

  // A reload after syncing must not upload it a second time
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Workout done" }),
  ).toBeVisible();

  const workouts = await getWorkouts(TEST_USER.id);
  expect(workouts).toEqual([{ id: draftId, setCount: 3 }]);
});
