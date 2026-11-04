import { test, expect } from "@playwright/test";
import { loginAsDemo } from "./fixtures";

test("toggling a task on Daily Learning persists across reload, then reverts cleanly", async ({ page }) => {
  await loginAsDemo(page);
  await page.goto("/daily");

  const firstCheckbox = page.getByRole("checkbox").first();
  await expect(firstCheckbox).toBeVisible();
  const wasChecked = (await firstCheckbox.getAttribute("aria-checked")) === "true";

  await firstCheckbox.click();
  await expect(firstCheckbox).toHaveAttribute("aria-checked", String(!wasChecked));

  await page.reload();
  const checkboxAfterReload = page.getByRole("checkbox").first();
  await expect(checkboxAfterReload).toHaveAttribute("aria-checked", String(!wasChecked));

  // Revert so the seeded demo account's progress is untouched by the test run.
  await checkboxAfterReload.click();
  await expect(checkboxAfterReload).toHaveAttribute("aria-checked", String(wasChecked));
});
