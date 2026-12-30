import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const base = process.env.SERVER_TEST_URL || "http://127.0.0.1:3100";
assert.match(base, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/);
await mkdir(".local", { recursive: true });
for (const disabled of [false, true]) {
  const browser = await chromium.launch({
    channel: process.env.PW_CHANNEL || "chrome",
    args: disabled ? ["--disable-webgl"] : [],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 960 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    await page.goto(base);
    await page.waitForSelector(".stage canvas");
    await page.waitForTimeout(1250);
    const result = await page.evaluate(async () => {
      const webgl = !!document.createElement("canvas").getContext("webgl");
      const canvas = document.querySelector(".stage canvas");
      const ctx = canvas.getContext("2d");
      const colored = ctx
        .getImageData(0, 0, canvas.width, canvas.height)
        .data.some((x) => x > 0);
      const intervals = [];
      await new Promise((resolve) => {
        let previous;
        function frame(now) {
          if (previous) intervals.push(now - previous);
          previous = now;
          if (intervals.length === 90) resolve();
          else requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
      intervals.sort((a, b) => a - b);
      return {
        webgl,
        colored,
        medianFrameMs: intervals[45].toFixed(1),
        p95FrameMs: intervals[85].toFixed(1),
        jsTransferBytes: performance
          .getEntriesByType("resource")
          .filter((r) => r.name.includes(".js"))
          .reduce((total, r) => r.transferSize + total, 0),
      };
    });
    console.log({ disabled, ...result });
    if (disabled) assert.equal(result.webgl, false);
    assert.ok(result.colored);
    if (!disabled) await page.screenshot({ path: ".local/landing.png" });
    await page
      .getByRole("button", { name: "Explore React", exact: true })
      .click();
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Explore Live Demo" }).click();
    await page.locator(".radar").waitFor();
    await page.waitForTimeout(1400);
    if (!disabled) await page.screenshot({ path: ".local/dashboard.png" });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
