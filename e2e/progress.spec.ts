import { test, expect } from "@playwright/test";
import { loginAsDemo } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await loginAsDemo(page);
  await page.goto("/progress");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Progress");
});

test("Progress shows stats, this week's review, assignment, LinkedIn post and notes", async ({ page }) => {
  await expect(page.getByText("Days completed", { exact: true })).toBeVisible();
  await expect(page.getByText("Current streak", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Week \d+ review$/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Weekly assignment" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /^LinkedIn post for week \d+$/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Learning notes" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Projects, skills & portfolio" })).toBeVisible();
  await expect(page.getByText("Something went wrong")).toHaveCount(0);
});

test("a weekly review answer saves and survives a reload", async ({ page }) => {
  const field = page.getByLabel("What do I need to improve?");
  test.skip(!(await field.isVisible()), "This week's review is already locked on the demo account.");

  const original = await field.inputValue();
  const marker = `e2e review ${Date.now()}`;
  await field.fill(marker);
  await field.blur();
  await expect(page.locator("#review").getByText("Saved").first()).toBeVisible();

  await page.reload();
  await expect(page.getByLabel("What do I need to improve?")).toHaveValue(marker);

  await page.getByLabel("What do I need to improve?").fill(original);
  await page.getByLabel("What do I need to improve?").blur();
  await expect(page.locator("#review").getByText("Saved").first()).toBeVisible();
});

test("the LinkedIn draft is built from real progress and can be copied", async ({ page }) => {
  const draft = page.getByRole("textbox", { name: /^LinkedIn post for week \d+$/ });
  await expect(draft).toHaveValue(/Week \d+ of my 365-day developer journey\./);
  await expect(draft).toHaveValue(/\d+\/\d+ days completed/);
  await expect(page.getByRole("button", { name: "Copy" })).toBeVisible();
});

test("without an API key, submitting says the mentor isn't set up and records no grade", async ({ page }) => {
  const notSetUp = page.getByText("The AI mentor needs an Anthropic API key");
  // When a real key is configured this test would spend money on a real grading call — skip it.
  test.skip(!(await notSetUp.isVisible()), "An Anthropic API key is configured; not calling the real mentor in tests.");

  const notes = page.getByLabel("Notes for the mentor");
  await notes.fill(`e2e: testing the not-configured mentor path (${Date.now()})`);
  await notes.blur();
  await expect(page.locator("#assignment").getByText("Saved").first()).toBeVisible();

  await page.getByRole("button", { name: /Submit for mentor review|Resubmit for mentor review/ }).click();
  await expect(page.getByText(/Submitted, but not graded yet: The AI mentor isn't set up yet/)).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.locator("#assignment").getByText("/ 100")).toHaveCount(0);
});
