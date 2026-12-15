import { expect, test } from "@playwright/test";

import { SEEDED_SHARE_ID } from "./env";

// A share link is opened by someone without an account
test.use({ storageState: { cookies: [], origins: [] } });

test("the public share page renders without signing in", async ({ page }) => {
  const response = await page.goto(`/s/${SEEDED_SHARE_ID}`);

  expect(response?.status()).toBe(200);
  await expect(page).toHaveURL(`/s/${SEEDED_SHARE_ID}`);
  await expect(page.getByText("Shared workout")).toBeVisible();
  // 3×5 at 100 kg plus 2×8 at 80 kg and 7 at 77.5 kg
  await expect(page.getByText(/^3[,\s\u00a0\u202f]?323 kg$/)).toBeVisible();
  await expect(page.getByText("Back Squat")).toBeVisible();
  await expect(page.getByText("Bench Press")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Log your own workouts" }),
  ).toBeVisible();
});

test("an unknown share id shows the not-shared message", async ({ page }) => {
  await page.goto("/s/00000000-0000-4000-8000-000000000000");
  await expect(
    page.getByText("This workout isn't shared anymore."),
  ).toBeVisible();
});

test("the app itself still requires signing in", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/login");
});
