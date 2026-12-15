import { expect, type Page } from "@playwright/test";

export async function startWorkout(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Start workout" }).click();
  await expect(
    page.getByRole("button", { name: "Finish workout" }),
  ).toBeVisible();
}

export async function addExercise(page: Page, name: string) {
  await page.getByRole("button", { name: "Add exercise" }).click();
  const picker = page.getByRole("dialog", { name: "Add exercise" });
  await picker.getByRole("searchbox", { name: "Search exercises" }).fill(name);
  await picker
    .getByRole("button", { name: new RegExp(`^${name}`) })
    .first()
    .click();
  await expect(picker).toBeHidden();
}

/** Types a strength set and ticks it off; `number` is 1-based like the UI */
export async function logSet(
  page: Page,
  number: number,
  { weightKg, reps }: { weightKg: number; reps: number },
) {
  if (number > 1) await page.getByRole("button", { name: "Add set" }).click();
  await page
    .getByRole("textbox", { name: `Set ${number} weight in kg` })
    .fill(String(weightKg));
  await page
    .getByRole("textbox", { name: `Set ${number} reps` })
    .fill(String(reps));
  await page.getByRole("button", { name: `Set ${number} done` }).click();
}

/**
 * Waits until the service worker controls the page, then reloads once so the
 * app shell (HTML, JS, CSS) is fetched through it and lands in its caches.
 * That's what a returning user has; a first visit can't work offline.
 */
export async function primeOfflineCache(page: Page) {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (navigator.serviceWorker.controller) return;
    await new Promise<void>((resolve) =>
      navigator.serviceWorker.addEventListener("controllerchange", () =>
        resolve(),
      ),
    );
  });
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Start workout" }),
  ).toBeVisible();
}
