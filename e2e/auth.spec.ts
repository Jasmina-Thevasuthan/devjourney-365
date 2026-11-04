import { test, expect } from "@playwright/test";
import { loginAsDemo } from "./fixtures";

test("unauthenticated visitor is redirected to login", async ({ page }) => {
  await page.goto("/roadmap");
  await expect(page).toHaveURL("/login");
});

test("signs in with the demo account, then signs out via the account menu", async ({ page }) => {
  await loginAsDemo(page);

  const accountTrigger = page.locator("header button", { hasText: "Learner" }).first();
  await accountTrigger.click();
  await page.getByRole("menuitem", { name: "Sign Out" }).click();
  await expect(page).toHaveURL("/login");

  // Route protection holds after sign-out: a protected route bounces back to login.
  await page.goto("/roadmap");
  await expect(page).toHaveURL("/login");
});
