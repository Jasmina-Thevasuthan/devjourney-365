import { test, expect } from "@playwright/test";
import { loginAsDemo } from "./fixtures";

const SIDEBAR_SECTIONS = ["Today", "Roadmap", "Progress", "Settings"];

// Every page that existed before the navigation was simplified must still load — they are now
// reached from Progress (or Today) rather than the sidebar, but their routes are unchanged.
const PAGES: { href: string; heading: string }[] = [
  { href: "/roadmap", heading: "365-Day Roadmap" },
  { href: "/progress", heading: "Progress" },
  { href: "/assignments", heading: "Assignments" },
  { href: "/projects", heading: "Projects" },
  { href: "/skills", heading: "Skills" },
  { href: "/reviews", heading: "Weekly Reviews" },
  { href: "/linkedin", heading: "LinkedIn Studio" },
  { href: "/github", heading: "GitHub Portfolio" },
  { href: "/journal", heading: "Learning Journal" },
  { href: "/analytics", heading: "Analytics" },
  { href: "/settings", heading: "Settings" },
];

test("the sidebar shows exactly the four main sections", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await loginAsDemo(page);
  const links = page.locator("aside nav a");
  await expect(links).toHaveText(SIDEBAR_SECTIONS);
});

test("every existing page still loads its real page, not an error or 404", async ({ page }) => {
  await loginAsDemo(page);

  for (const { href, heading } of PAGES) {
    const response = await page.goto(href);
    expect(response?.status(), `${href} responded with an error status`).toBeLessThan(400);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.getByText("Something went wrong")).toHaveCount(0);
  }
});

test("Progress links to every section that moved out of the sidebar", async ({ page }) => {
  await loginAsDemo(page);
  await page.goto("/progress");
  for (const { href } of PAGES.filter((p) => !["/roadmap", "/progress", "/settings"].includes(p.href))) {
    await expect(page.locator(`main a[href="${href}"]`).first()).toBeVisible();
  }
});

test("the old Coding Challenges URL forwards to Today", async ({ page }) => {
  await loginAsDemo(page);
  await page.goto("/challenges");
  await expect(page).toHaveURL("/");
});

test("moved pages highlight their new sidebar section", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await loginAsDemo(page);
  await page.goto("/reviews");
  await expect(page.locator("aside nav a[aria-current='page']")).toHaveText("Progress");
  await page.goto("/daily");
  await expect(page.locator("aside nav a[aria-current='page']")).toHaveText("Today");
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
  await page.setViewportSize({ width: 1280, height: 800 });
  await loginAsDemo(page);
  await page.locator("aside").getByRole("link", { name: "Roadmap", exact: true }).click();
  await expect(page).toHaveURL("/roadmap");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("365-Day Roadmap");
});
