import { test, expect } from "@playwright/test";
import { loginAsDemo } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await loginAsDemo(page);
  await page.goto("/roadmap");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("365-Day Roadmap");
});

test("shows all 12 phases without listing all 365 days at once", async ({ page }) => {
  const phaseButtons = page.getByRole("button", { name: /^\S*\s*Phase \d+:/ });
  await expect(phaseButtons).toHaveCount(12);
  // Only the current phase and current week start open — a handful of day rows, not 365.
  const dayRows = page.getByRole("button", { name: /Day \d+/ });
  expect(await dayRows.count()).toBeLessThan(15);
  await expect(page.getByText("Today", { exact: true }).first()).toBeVisible();
});

test("a phase expands to weeks, a week to days, and a day opens its full lesson", async ({ page }) => {
  await page.getByRole("button", { name: /Phase 3: TypeScript & React/ }).click();
  const week = page.getByRole("button", { name: /^Week 10\b/ });
  await expect(week).toBeVisible();
  await week.click();

  await page.getByRole("button", { name: /Day 64\b/ }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet.getByText("Day 64", { exact: false }).first()).toBeVisible();
  await expect(sheet.getByRole("heading", { name: "Learning objectives" })).toBeVisible();
  await expect(sheet.getByRole("heading", { name: "Assignment" })).toBeVisible();

  // Page to the next day without closing the panel.
  const firstTitle = await sheet.getByRole("heading", { level: 2 }).first().textContent();
  await sheet.getByRole("button", { name: "Next day" }).click();
  await expect(sheet.getByText("Day 65", { exact: false }).first()).toBeVisible();
  await expect(sheet.getByRole("heading", { level: 2 }).first()).not.toHaveText(firstTitle ?? "");

  await sheet.getByRole("link", { name: /Open this day/ }).click();
  await expect(page).toHaveURL("/?day=65");
});

test("search finds days by topic and by day number", async ({ page }) => {
  const search = page.getByLabel("Search the roadmap");

  await search.fill("day 120");
  await expect(page.getByText("1 matching day.")).toBeVisible();
  await expect(page.getByRole("button", { name: /Day 120\b/ })).toBeVisible();

  await search.fill("react");
  await expect(page.getByText(/matching day/)).toBeVisible();
  expect(await page.getByRole("button", { name: /Day \d+/ }).count()).toBeGreaterThan(0);

  await search.fill("zzzz-no-such-topic");
  await expect(page.getByText(/No days match/)).toBeVisible();

  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page.getByRole("button", { name: /Phase 1:/ })).toBeVisible();
});
