// @ts-nocheck
// Does the quality ladder really step down on a slow machine? Throttles the CPU, scrolls, and prints the tier over time.
//   node scripts/ladder-check.mjs <url without ?quality> [--cpu 6]
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = (() => { for (const w of ["playwright", process.env.PLAYWRIGHT_PATH, join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright")]) { try { if (w) return require(w); } catch {} } throw new Error("no playwright"); })();
const args = process.argv.slice(2);
const url = args[0];
const cpu = args.includes("--cpu") ? Number(args[args.indexOf("--cpu") + 1]) : 6;
const browser = await chromium.launch({ headless: true, args: ["--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist"] });
const context = await browser.newContext({ viewport: { width: 1536, height: 960 }, deviceScaleFactor: 2 });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(2500);
const tier = () => page.evaluate(() => document.documentElement.dataset.quality);
console.log("start tier:", await tier());
await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
const t0 = Date.now();
let last = await tier();
await page.mouse.move(768, 480);
for (let i = 0; i < 700 && Date.now() - t0 < 30000; i++) {
  await page.mouse.wheel(0, 40);
  await page.waitForTimeout(16);
  if (i % 10 === 0) { const t = await tier(); if (t !== last) { console.log(`${((Date.now() - t0) / 1000).toFixed(1)}s: ${last} -> ${t}`); last = t; } }
}
console.log("final tier:", await tier(), "remembered:", await page.evaluate(() => sessionStorage.getItem("nk-quality")));
await browser.close();
