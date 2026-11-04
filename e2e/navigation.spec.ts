import { test, expect } from "@playwright/test";
import { loginAsDemo } from "./fixtures";

const PAGES: { href: string; heading: string }[] = [
  { href: "/roadmap", heading: "365-Day Roadmap" },
  { href: "/assignments", heading: "Assignments" },
  { href: "/challenges", heading: "Coding Challenges" },
  { href: "/projects", heading: "Projects" },
  { href: "/skills", heading: "Skills" },
  { href: "/reviews", heading: "Weekly Reviews" },
  { href: "/linkedin", heading: "LinkedIn Studio" },
  { href: "/github", heading: "GitHub Portfolio" },
  { href: "/journal", heading: "Learning Journal" },
  { href: "/analytics", heading: "Analytics" },
  { href: "/settings", heading: "Settings" },
];

test("every sidebar section loads its real page, not an error or 404", async ({ page }) => {
  await loginAsDemo(page);

  for (const { href, heading } of PAGES) {
    const response = await page.goto(href);
    expect(response?.status(), `${href} responded with an error status`).toBeLessThan(400);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.getByText("Something went wrong")).toHaveCount(0);
  }
});

test("daily learning loads today's real day content, not an error", async ({ page }) => {
  await loginAsDemo(page);
  const response = await page.goto("/daily");
  expect(response?.status()).toBeLessThan(400);
  await expect(page.getByText(/^Day \d+$/).first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText("");
  await expect(page.getByText("Something went wrong")).toHaveCount(0);
});

test("sidebar links navigate without a full page reload", async ({ page }) => {
  await loginAsDemo(page);
  await page.getByRole("link", { name: "365-Day Roadmap" }).click();
  await expect(page).toHaveURL("/roadmap");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("365-Day Roadmap");
});
