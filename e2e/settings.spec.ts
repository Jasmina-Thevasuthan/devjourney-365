import { test, expect } from "@playwright/test";
import { loginAsDemo } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await loginAsDemo(page);
  await page.goto("/settings");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Settings");
});

test("Settings shows only the essentials", async ({ page }) => {
  await expect(page.getByText("Signed in as")).toBeVisible();
  await expect(page.getByLabel("Start date (Day 1)")).toBeVisible();
  await expect(page.getByLabel("Daily study target (minutes)")).toBeVisible();
  await expect(page.getByLabel("New password", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  await expect(page.getByLabel("Timezone")).toHaveCount(0);
});

test("the daily target saves and appears next to the timer on Today", async ({ page }) => {
  const target = page.getByLabel("Daily study target (minutes)");
  const original = await target.inputValue();
  const next = original === "240" ? "210" : "240";

  await target.fill(next);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved")).toBeVisible();

  await page.goto("/");
  const label = Number(next) === 240 ? "of 4h logged" : "of 3h 30m logged";
  await expect(page.getByText(label, { exact: false })).toBeVisible();

  // Restore the demo account's original target.
  await page.goto("/settings");
  await page.getByLabel("Daily study target (minutes)").fill(original);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved")).toBeVisible();
});

test("password change checks its input before calling Supabase", async ({ page }) => {
  await page.getByLabel("New password", { exact: true }).fill("short");
  await page.getByLabel("Confirm new password").fill("short");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Use at least 8 characters.")).toBeVisible();

  await page.getByLabel("New password", { exact: true }).fill("a-long-password-1");
  await page.getByLabel("Confirm new password").fill("a-long-password-2");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("The two passwords don't match.")).toBeVisible();
});
