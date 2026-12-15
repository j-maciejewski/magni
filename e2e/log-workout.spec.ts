import { expect, test } from "@playwright/test";

import { clearHistory, getWorkouts, sql } from "./db";
import { TEST_USER } from "./env";
import { addExercise, logSet, startWorkout } from "./helpers";

test.beforeEach(() => clearHistory(TEST_USER.id));

test("logs a workout with sets and saves it to the server", async ({
  page,
}) => {
  await startWorkout(page);
  await addExercise(page, "Bench Press");
  await logSet(page, 1, { weightKg: 60, reps: 8 });
  await logSet(page, 2, { weightKg: 62.5, reps: 6 });

  await expect(page.getByText("2/2")).toBeVisible();
  await page.getByRole("button", { name: "Finish workout" }).click();

  await expect(page.getByText(/^Workout saved/)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Workout done" }),
  ).toBeVisible();

  const workouts = await getWorkouts(TEST_USER.id);
  expect(workouts).toHaveLength(1);

  const sets = await sql<{ weightKg: string; reps: number }[]>`
    select s.weight_kg as "weightKg", s.reps
    from set s
    join workout_exercise we on we.id = s.workout_exercise_id
    join exercise e on e.id = we.exercise_id
    where we.workout_id = ${workouts[0]!.id} and e.name = 'Bench Press'
    order by s.position
  `;
  expect(sets.map((s) => [Number(s.weightKg), s.reps])).toEqual([
    [60, 8],
    [62.5, 6],
  ]);
});
