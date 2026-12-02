// @ts-nocheck
// Screenshots of the shapes: genre signs on the theater wall, filter chips, tabs, hero buttons, card tags, rail and indicators.
//   node scripts/shape-shots.mjs <outDir> <baseUrl> <prefix>     e.g.  node scripts/shape-shots.mjs design/progress http://localhost:3101 before
// Headless only. Forces the high tier so the tour's signs and street notes are drawn.
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = (() => {
  for (const where of ["playwright", process.env.PLAYWRIGHT_PATH, join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright")]) {
    try { if (where) return require(where); } catch {}
  }
  throw new Error("Playwright not found");
})();
const [outDir = "design/progress", base = "http://localhost:3101", prefix = "shapes"] = process.argv.slice(2);
const browser = await chromium.launch({ headless: true });
for (const [w, h] of [[1440, 900], [360, 800]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500 });
  const page = await ctx.newPage();
  const jump = async (y) => { await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y); await page.waitForTimeout(1100); };
  const shot = async (name) => page.screenshot({ path: `${outDir}/shapes-${prefix}-${name}-${w}.jpg`, type: "jpeg", quality: 82 });
  const go = async (path, wait = 1800) => { await page.goto(base + path, { waitUntil: "load" }); await page.waitForTimeout(wait); };
  // Home: first screen (hero buttons), the tour wall with the genre signs (desktop only), the picks and rail.
  await go("/?quality=high");
  await shot("home-top");
  if (w >= 1024) {
    for (const [name, y] of [["tour-tonight", 900], ["tour-poster", 1350], ["tour-signs", 1700]]) { await jump(y); await shot(name); }
    await jump(4200); await shot("lobby-picks");
  } else {
    await page.locator(".nk-tour-still").scrollIntoViewIfNeeded(); await page.waitForTimeout(700); await shot("tour-still");
  }
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight * 0.55)); await page.waitForTimeout(1200); await shot("home-rows");
  await go("/trailers"); await shot("trailers-filters");
  await page.evaluate(() => scrollTo(0, 1100)); await page.waitForTimeout(900); await shot("trailers-feed");
  await go("/new-and-popular"); await page.evaluate(() => scrollTo(0, 450)); await page.waitForTimeout(900); await shot("tabs");
  await go("/genres/action"); await page.evaluate(() => scrollTo(0, 500)); await page.waitForTimeout(1000); await shot("genre-cards");
  await go("/title/27205?type=movie"); await page.evaluate(() => scrollTo(0, 500)); await page.waitForTimeout(900); await shot("title");
  await ctx.close();
}
await browser.close();
console.log("done");
