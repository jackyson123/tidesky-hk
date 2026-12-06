import { expect, test } from "@playwright/test";

const HERO_COUNTDOWN = /(\d{1,2}日 )?\d{2}:\d{2}:\d{2}/;

test.describe("TideSky HK dashboard", () => {
  test("renders live data with no console or page errors", async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#tide")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("heading", { name: "潮汐實況" })).toBeVisible();

    // Hero countdown and sun/moon figures
    await expect(page.getByTestId("hero-countdown")).toHaveText(HERO_COUNTDOWN, { timeout: 15_000 });
    await expect(page.locator("#overview").getByText("Sunrise", { exact: true })).toBeVisible();
    await expect(page.locator("#overview").getByText("Sunset", { exact: true })).toBeVisible();

    // Tide chart rendered by Recharts
    await expect(page.locator("#tide .recharts-surface")).toBeVisible();
    await expect(page.locator("#tide").getByText("鰂魚涌", { exact: false }).first()).toBeVisible();

    // Visibility stations from LTMV
    await expect(page.getByRole("heading", { name: "維港能見度" })).toBeVisible();
    await expect(page.locator("#visibility").getByText("中環", { exact: true })).toBeVisible();

    // Stargazing score and tombolo reference card
    await expect(page.getByRole("heading", { name: "觀星指數" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "連島沙洲安全參考" })).toBeVisible();
    await expect(page.getByText("未來九晚觀星展望")).toBeVisible();

    expect(pageErrors, `page errors: ${pageErrors.join(" | ")}`).toHaveLength(0);
    expect(consoleErrors, `console errors: ${consoleErrors.join(" | ")}`).toHaveLength(0);
  });

  test("has no horizontal overflow at this viewport", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#tide")).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(800);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("switches tide station and date", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#tide")).toBeVisible({ timeout: 30_000 });

    const stationSelect = page.getByLabel("選擇潮汐站");
    await stationSelect.selectOption("TMW");
    await expect(page.locator("#tide")).toContainText("大廟灣", { timeout: 25_000 });

    const tomorrow = new Date(Date.now() + 8 * 3600 * 1000 + 86_400_000).toISOString().slice(0, 10);
    await page.getByLabel("選擇潮汐日期").fill(tomorrow);
    await expect(page.locator("#overview")).toContainText("所選日期", { timeout: 25_000 });
    await expect(page.locator("#tide")).toContainText(tomorrow.replace(/-/g, " / "), { timeout: 25_000 });
  });

  test("switches the tide height unit", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#tide")).toBeVisible({ timeout: 30_000 });

    const ftButton = page.getByRole("button", { name: "ft", exact: true });
    await ftButton.click();
    await expect(page.locator("#tide").getByText("現在水位").locator("..")).toContainText("ft", { timeout: 10_000 });
    await expect(page.locator("#tide").getByText("今日潮差").locator("..")).toContainText("ft");
  });

  test("tombolo card states its reference thresholds", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const card = page.locator("#tombolo");
    await expect(card).toBeVisible({ timeout: 30_000 });
    await expect(card).toContainText("參考門檻");
    await expect(card).toContainText("非官方安全指引");
    await expect(card).toContainText("橋咀洲");
  });
});
