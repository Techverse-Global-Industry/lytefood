import { defineConfig, devices } from "@playwright/test";

const port = 3200;

/**
 * Browser tests on a phone and a laptop. They build the site into .next-e2e with a fake WhatsApp
 * test number, so links can be checked without touching the real build or a real phone.
 * Set PLAYWRIGHT_CHANNEL=msedge or chrome to use an installed browser instead of Playwright's own.
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${port}`,
    channel: process.env.PLAYWRIGHT_CHANNEL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    {
      name: "laptop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${port}`,
    port,
    timeout: 300_000,
    reuseExistingServer: false,
    env: {
      NEXT_DIST_DIR: ".next-e2e",
      NEXT_PUBLIC_DEMO: "true",
      NEXT_PUBLIC_DEMO_WHATSAPP: "2290100000000",
    },
  },
});
