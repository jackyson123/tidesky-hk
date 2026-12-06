import { defineConfig } from "@playwright/test";

/**
 * End-to-end checks for TideSky HK.
 * Run `npm run build` first, then `npx playwright test`.
 * The suite covers the three viewports Jacky uses: desktop 1440×900,
 * mobile Chrome "desktop site" 980×1400 and phone 390×844.
 */
const PORT = process.env.PW_PORT ?? "3390";

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "tablet", use: { viewport: { width: 980, height: 1400 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: `npm run start -- -H 127.0.0.1 -p ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 240_000,
  },
});
