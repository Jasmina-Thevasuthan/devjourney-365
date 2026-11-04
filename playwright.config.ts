import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "edge", use: { ...devices["Desktop Edge"], channel: "msedge" } }],
  webServer: {
    // A production server avoids next dev's HMR websocket, which this sandboxed environment
    // can't keep open — a dropped HMR connection triggers a full page reload mid-test and
    // wipes in-flight form state, which looks like a broken sign-in but isn't one.
    command: "npm run build && npm run start -- -p 3100",
    url: "http://127.0.0.1:3100/login",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
