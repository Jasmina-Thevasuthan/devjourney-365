import { test, expect } from "@playwright/test";
import { loginAsDemo } from "./fixtures";

test.describe("desktop layout", () => {
  test("shows the fixed sidebar, no hamburger menu", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginAsDemo(page);
    await expect(page.locator("aside")).toBeVisible();
    await expect(page.getByRole("button", { name: "Open navigation" })).toBeHidden();
  });
});

test.describe("mobile layout", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("hides the sidebar behind a hamburger menu that opens real navigation", async ({ page }) => {
    await loginAsDemo(page);
    await expect(page.locator("aside")).toBeHidden();

    const menuButton = page.getByRole("button", { name: "Open navigation" });
    await expect(menuButton).toBeVisible();
    await menuButton.click();

    const roadmapLink = page.getByRole("dialog").getByRole("link", { name: "Roadmap", exact: true });
    await expect(roadmapLink).toBeVisible();
    await roadmapLink.click();
    await expect(page).toHaveURL("/roadmap");
  });
});
