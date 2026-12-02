// @ts-nocheck
// Screenshots of the zoom tour at chosen scroll positions (headless, 1440x900, high quality tier).
//   node scripts/tour-shots.mjs <outDir> [baseUrl] [positions comma separated] [width] [height]
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = (() => { for (const w of ["playwright", process.env.PLAYWRIGHT_PATH, join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright")]) { try { if (w) return require(w); } catch {} } throw new Error("no playwright"); })();
const [out, base = "http://localhost:3101", pos = "0,500,700,950,1250,1600,1850,2050,2800,3500", w = "1440", h = "900"] = process.argv.slice(2);
const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ viewport: { width: +w, height: +h } })).newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
await page.goto(base + "/?quality=high", { waitUntil: "load" });
await page.waitForTimeout(2500);
for (const y of pos.split(",").map(Number)) {
  await page.evaluate((v) => scrollTo(0, v), y);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/tour-${w}-y${y}.jpg`, type: "jpeg", quality: 80 });
}
console.log("errors:", errors);
await browser.close();
