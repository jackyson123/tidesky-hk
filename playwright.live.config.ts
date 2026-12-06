import { defineConfig } from "@playwright/test";

/**
 * Live verification against a deployed URL (no local web server).
 *   PLAYWRIGHT_LIVE_URL=https://tidesky-hk.vercel.app npx playwright test --config playwright.live.config.ts
 */
const baseURL = process.env.PLAYWRIGHT_LIVE_URL;

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 25_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "tablet", use: { viewport: { width: 980, height: 1400 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
  ],
});
