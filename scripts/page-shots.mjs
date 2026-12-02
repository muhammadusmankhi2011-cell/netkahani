// @ts-nocheck
// Proof screenshots of the site's pages at 1440 and 360 wide (top of page and one scrolled spot), headless.
//   node scripts/page-shots.mjs <outDir> [baseUrl] [prefix]
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = (() => { for (const w of ["playwright", process.env.PLAYWRIGHT_PATH, join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright")]) { try { if (w) return require(w); } catch {} } throw new Error("no playwright"); })();
const [out, base = "http://localhost:3101", prefix = "page"] = process.argv.slice(2);
const PAGES = { home: "/", trailers: "/trailers", "trailers-upcoming": "/trailers?filter=upcoming", genres: "/genres", "genre-action": "/genres/action", "new-popular": "/new-and-popular", search: "/search", "search-q": "/search?q=dune", title: "/title/27205?type=movie", "my-list": "/my-list", "sign-in": "/sign-in", "sign-up": "/sign-up", "forgot-password": "/forgot-password", "not-found": "/no-such-page" };
const browser = await chromium.launch({ headless: true });
const errors = {};
for (const [w, h] of [[1440, 900], [360, 800]]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  page.on("pageerror", (e) => (errors[w] ??= []).push(String(e).slice(0, 160)));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && (errors[w] ??= []).push(m.text().slice(0, 160)));
  for (const [name, path] of Object.entries(PAGES)) {
    await page.goto(base + path + (path.includes("?") ? "&" : "?") + "quality=high", { waitUntil: "load" });
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `${out}/${prefix}-${name}-${w}-top.jpg`, type: "jpeg", quality: 78 });
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    if (max > h * 1.1 && name !== "home") {
      await page.evaluate((y) => scrollTo(0, y), Math.min(max, Math.round(h * 1.4)));
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${out}/${prefix}-${name}-${w}-scrolled.jpg`, type: "jpeg", quality: 78 });
    }
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    if (sideways) (errors[w] ??= []).push(`sideways scroll on ${name}`);
  }
  await page.context().close();
}
console.log("problems:", JSON.stringify(errors));
await browser.close();
