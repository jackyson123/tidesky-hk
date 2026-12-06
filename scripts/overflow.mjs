import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(process.env.BASE_URL ?? "http://127.0.0.1:3390", { waitUntil: "networkidle" });
await page.waitForTimeout(800);
const offenders = await page.evaluate(() => {
  const width = document.documentElement.clientWidth;
  const out = [];
  document.querySelectorAll("*").forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.right > width + 0.5 || rect.left < -0.5) {
      const style = getComputedStyle(el);
      if (style.position === "fixed") return;
      out.push({
        tag: el.tagName,
        cls: (el.className && String(el.className).slice(0, 120)) || "",
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        width: Math.round(rect.width),
      });
    }
  });
  return { width, scrollWidth: document.documentElement.scrollWidth, out: out.slice(0, 25) };
});
console.log(JSON.stringify(offenders, null, 1));
await browser.close();
