import { chromium } from "@playwright/test";

const base = process.env.LIVE_URL ?? "https://tidesky-hk.vercel.app";
const outDir = "/workspace/downloads";

const shots = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

const browser = await chromium.launch();
for (const shot of shots) {
  const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height } });
  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(err.message));

  const response = await page.goto(base, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForSelector("#tide", { timeout: 30_000 });
  await page.waitForTimeout(1500);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const title = await page.title();

  await page.screenshot({ path: `${outDir}/tidesky-hk-${shot.name}.png` });
  await page.screenshot({ path: `${outDir}/tidesky-hk-${shot.name}-full.png`, fullPage: true });
  console.log(
    JSON.stringify({
      viewport: shot.name,
      status: response?.status(),
      title,
      overflow,
      pageHeight: height,
      consoleErrors,
      pageErrors,
    }),
  );
  await page.close();
}
await browser.close();
