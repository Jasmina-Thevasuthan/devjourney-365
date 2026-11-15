import { test, expect, type Page } from "@playwright/test";
import { loginAsDemo } from "./fixtures";

// Tests that change data work on the last day of the program, which nobody reaches during
// normal use, and put everything back afterwards so the demo account is left as it was.
const TEST_DAY = 365;

async function openTestDay(page: Page) {
  await page.goto(`/?day=${TEST_DAY}`);
  await expect(page.getByText(`Day ${TEST_DAY}`, { exact: true }).first()).toBeVisible();
}

function checklist(page: Page) {
  return page.locator("section", { has: page.getByRole("heading", { name: "Today's checklist" }) });
}

test("Today opens on the current learning day", async ({ page }) => {
  await loginAsDemo(page);
  await expect(page).toHaveURL("/");
  await expect(page.getByText(/^Day \d+$/).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Today's checklist" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Save your progress" })).toBeVisible();
  await expect(page.getByText("Something went wrong")).toHaveCount(0);
});

test("the old /daily URL forwards to Today, keeping the chosen day", async ({ page }) => {
  await loginAsDemo(page);
  await page.goto("/daily?day=12");
  await expect(page).toHaveURL("/?day=12");
  await expect(page.getByText("Day 12", { exact: true }).first()).toBeVisible();
});

test("ticking a checklist item saves and survives a reload", async ({ page }) => {
  await loginAsDemo(page);
  await openTestDay(page);

  const first = checklist(page).getByRole("checkbox").first();
  const wasChecked = (await first.getAttribute("aria-checked")) === "true";

  await first.click();
  await expect(checklist(page).getByText("Saved")).toBeVisible();
  await page.reload();
  await expect(checklist(page).getByRole("checkbox").first()).toHaveAttribute("aria-checked", String(!wasChecked));

  await checklist(page).getByRole("checkbox").first().click();
  await expect(checklist(page).getByText("Saved")).toBeVisible();
  await page.reload();
  await expect(checklist(page).getByRole("checkbox").first()).toHaveAttribute("aria-checked", String(wasChecked));
});

test("learning notes save automatically and survive a reload", async ({ page }) => {
  await loginAsDemo(page);
  await openTestDay(page);

  const learned = page.getByLabel("What did I learn today?");
  const original = await learned.inputValue();
  const marker = `e2e note ${Date.now()}`;

  await learned.fill(marker);
  await learned.blur();
  await expect(page.getByText("Saved").first()).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("What did I learn today?")).toHaveValue(marker);

  await page.getByLabel("What did I learn today?").fill(original);
  await page.getByLabel("What did I learn today?").blur();
  await expect(page.getByText("Saved").first()).toBeVisible();
});

test("confidence rating saves and survives a reload", async ({ page }) => {
  await loginAsDemo(page);
  await openTestDay(page);

  const buttons = page.getByRole("button", { name: /^Confidence \d out of 5$/ });
  let original: number | null = null;
  for (let i = 0; i < 5; i++) {
    if ((await buttons.nth(i).getAttribute("aria-pressed")) === "true") original = i + 1;
  }
  const target = original === 4 ? 3 : 4;

  await page.getByRole("button", { name: `Confidence ${target} out of 5` }).click();
  await expect(page.getByRole("button", { name: `Confidence ${target} out of 5` })).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.getByRole("button", { name: `Confidence ${target} out of 5` })).toHaveAttribute("aria-pressed", "true");

  // A rating can't be cleared back to "none", so only restore when there was one before.
  if (original !== null) {
    await page.getByRole("button", { name: `Confidence ${original} out of 5` }).click();
    await expect(page.getByRole("button", { name: `Confidence ${original} out of 5` })).toHaveAttribute("aria-pressed", "true");
  }
});

test("a day can only be completed once every checklist item is ticked, and can be reopened", async ({ page }) => {
  await loginAsDemo(page);
  await openTestDay(page);

  const boxes = checklist(page).getByRole("checkbox");
  const count = await boxes.count();
  const originallyChecked: boolean[] = [];
  for (let i = 0; i < count; i++) originallyChecked.push((await boxes.nth(i).getAttribute("aria-checked")) === "true");
  const alreadyComplete = await page.getByText(`Day ${TEST_DAY} is complete.`).isVisible();
  test.skip(alreadyComplete, "Day 365 is already complete on this account; leaving it untouched.");

  const completeButton = page.getByRole("button", { name: `Complete Day ${TEST_DAY}` });
  if (originallyChecked.some((c) => !c)) await expect(completeButton).toBeDisabled();

  for (let i = 0; i < count; i++) {
    if (!originallyChecked[i]) {
      await boxes.nth(i).click();
      await expect(boxes.nth(i)).toHaveAttribute("aria-checked", "true");
    }
  }
  await expect(completeButton).toBeEnabled();
  await completeButton.click();
  await expect(page.getByText(`Day ${TEST_DAY} complete. Nice work`)).toBeVisible();

  await page.reload();
  await expect(page.getByText(`Day ${TEST_DAY} is complete.`)).toBeVisible();

  // Put everything back: reopen, then untick what wasn't ticked before.
  await page.getByRole("button", { name: "Reopen" }).click();
  await page.getByRole("button", { name: "Reopen day" }).click();
  await expect(page.getByRole("button", { name: `Complete Day ${TEST_DAY}` })).toBeVisible();
  for (let i = 0; i < count; i++) {
    if (!originallyChecked[i]) {
      await checklist(page).getByRole("checkbox").nth(i).click();
      await expect(checklist(page).getByRole("checkbox").nth(i)).toHaveAttribute("aria-checked", "false");
    }
  }
});
