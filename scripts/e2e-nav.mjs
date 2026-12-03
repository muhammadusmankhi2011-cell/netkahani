// @ts-nocheck
// End-to-end test: "going to a page always looks like a fresh load of that page".
//
//   npm run build && npm run test:e2e            (starts its own server on a free port)
//   BASE_URL=http://localhost:3000 npm run test:e2e   (use a server that is already running)
//
// What it checks, headless, at 1440x900 with the page forced to the "low" quality tier (so petals and
// other loops cannot make two screenshots differ):
//   1. From the home page scrolled to several depths (including inside the pinned street/lobby story),
//      clicking each nav link (and the logo) lands at scrollY 0 and the first screen matches a fresh
//      load of the same URL.
//   2. On every other nav page, scrolled down, clicking its own link again resets it the same way.
//   3. Home -> another page -> browser Back, and Forward, also land at the top.
// "Matches" = under 1.5% of pixels differ by more than 32 (of 255) in any colour channel.
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

// Playwright is a devDependency (pinned 1.57.0). The fallbacks below only matter if node_modules is missing it.
const require = createRequire(import.meta.url);
const { chromium } = (() => {
  for (const where of ["playwright", process.env.PLAYWRIGHT_PATH, join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright")]) {
    try { if (where) return require(where); } catch {}
  }
  throw new Error("Playwright not found: set PLAYWRIGHT_PATH or run `npx playwright --version` once.");
})();

const MAX_DIFF = 0.015;
const ARRIVAL_WAIT = Number(process.env.EXTRA_WAIT ?? 0);
const failures = [];
const log = (ok, name, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  if (!ok) failures.push(name);
};

const freePort = () => new Promise((resolve) => { const s = createServer().listen(0, () => { const p = s.address().port; s.close(() => resolve(p)); }); });

let server;
let base = process.env.BASE_URL;
if (!base) {
  const port = await freePort();
  server = spawn("node_modules/.bin/next", ["start", "-p", String(port)], { stdio: "ignore" });
  base = `http://localhost:${port}`;
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(base)).ok) break; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
// Same tier in every page of this test, whatever the machine: a saved "low" rating, carrying the version
// the running site accepts (read out of its inline script).
const version = /m\.v===\\?"([^"\\]+)/.exec(await (await fetch(base)).text())?.[1];
if (!version) throw new Error("Could not read the site's version from its page.");
await context.addInitScript((v) => { try { localStorage.setItem("nk-quality", JSON.stringify({ tier: "low", until: Date.now() + 3600000, v, why: "test" })); } catch {} }, version);

const settle = async (page) => {
  // Only pictures on or near the first screen: lazy ones far down the page never load, and must not be waited for.
  await page.waitForFunction(() => [...document.images].every((i) => i.complete || i.getBoundingClientRect().top > innerHeight * 1.2 || i.getBoundingClientRect().bottom < 0), null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(800);
};
const shot = async (page) => {
  await settle(page);
  return page.screenshot({ animations: "disabled", caret: "hide" });
};
const diff = async (a, b) => {
  const [x, y] = await Promise.all([a, b].map((buf) => sharp(buf).raw().toBuffer({ resolveWithObject: true })));
  if (x.info.width !== y.info.width || x.info.height !== y.info.height) return 1;
  let bad = 0;
  for (let i = 0; i < x.data.length; i += x.info.channels) {
    if (Math.abs(x.data[i] - y.data[i]) > 32 || Math.abs(x.data[i + 1] - y.data[i + 1]) > 32 || Math.abs(x.data[i + 2] - y.data[i + 2]) > 32) bad++;
  }
  return bad / (x.info.width * x.info.height);
};

// A fresh load of each path, shot once.
const freshShots = new Map();
const fresh = async (path) => {
  if (!freshShots.has(path)) {
    const page = await context.newPage();
    await page.goto(base + path, { waitUntil: "load" });
    freshShots.set(path, await shot(page));
    await page.close();
  }
  return freshShots.get(path);
};

const check = async (name, page, path) => {
  await page.waitForTimeout(ARRIVAL_WAIT); // default 0: the page must already be right; EXTRA_WAIT=400 adds a grace period
  const y = await page.evaluate(() => Math.round(scrollY));
  const d = await diff(await shot(page), await fresh(path));
  log(y === 0 && d <= MAX_DIFF, name, `scrollY=${y} diff=${(d * 100).toFixed(2)}%`);
};

const open = async (path, scrollTo) => {
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  if (scrollTo) await page.evaluate((v) => scrollTo(0, v), scrollTo);
  await page.waitForTimeout(700);
  return page;
};
const nav = (page, href) => page.locator(`header a[href="${href}"]`).first();

// ONLY=back runs just the Back/Forward case (a quick check while working on it); ONLY=links skips it.
const only = process.env.ONLY ?? "";
const runLinks = !/back/i.test(only);
const runHistory = !/links/i.test(only);

try {
  // 1. Home scrolled to different depths, then Home (nav link) and the logo.
  if (runLinks) {
  const homeHeight = await (async () => { const p = await open("/"); const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.close(); return h; })();
  for (const y of [450, 2500, 4500, 8000, Math.round(homeHeight * 0.9)]) {
    for (const [how, target] of [["Home link", (p) => nav(p, "/")], ["logo", (p) => p.locator('header a[aria-label="NetKahani, home"]')]]) {
      const page = await open("/", y);
      await target(page).click();
      await check(`home scrolled to ${y}, ${how}`, page, "/");
      await page.close();
    }
  }

  // 2. Each other nav link: from home scrolled into the story, and again on the page itself.
  for (const href of ["/trailers", "/new-and-popular", "/my-list"]) {
    // This test is signed out, so My List lands on the sign-in page.
    const landing = href === "/my-list" ? "/sign-in?next=%2Fmy-list" : href;
    for (const y of [450, 4500]) {
      const page = await open("/", y);
      await nav(page, href).click();
      await page.waitForURL((url) => url.pathname + url.search === landing);
      await check(`home scrolled to ${y} -> ${href}`, page, landing);
      await page.close();
    }
    // "Click the link of the page you are on" needs you to be on it: signed out, you are never on My List.
    if (landing !== href) continue;
    const page = await open(href, 900);
    await nav(page, href).click();
    await check(`${href} scrolled, own link`, page, landing);
    await page.close();
  }

  // Genres: the nav item is a menu; open it and pick Action, from home and from the genre page itself.
  {
    const page = await open("/", 2500);
    await page.getByRole("button", { name: "Genres" }).click();
    await page.locator('[role="menuitem"] >> text=Action').first().click();
    await page.waitForURL("**/genres/action");
    await check("home scrolled to 2500 -> /genres/action", page, "/genres/action");
    await page.evaluate(() => scrollTo(0, 900));
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: "Genres" }).click();
    await page.locator('[role="menuitem"] >> text=Action').first().click();
    await check("/genres/action scrolled, own menu link", page, "/genres/action");
    await page.close();
  }
  // The Genres index (reached from the footer link, since the nav item is a menu).
  {
    const page = await open("/", 450);
    await page.locator('footer a[href="/genres"]').first().click();
    await page.waitForURL("**/genres");
    await check("home scrolled to 450 -> /genres", page, "/genres");
    await page.evaluate(() => scrollTo(0, 900));
    await page.waitForTimeout(500);
    await page.locator('footer a[href="/genres"]').first().click();
    await check("/genres scrolled, own link", page, "/genres");
    await page.close();
  }
  // Search: the nav icon opens a field on wide screens; Enter goes to /search?q=...
  {
    const page = await open("/", 2500);
    await page.getByRole("button", { name: /search/i }).first().click();
    await page.keyboard.type("dune");
    await page.keyboard.press("Enter");
    await page.waitForURL("**/search?q=dune");
    await check("home scrolled to 2500 -> search", page, "/search?q=dune");
    await page.close();
  }

  }

  // 3. Back and Forward.
  if (runHistory) {
    const page = await open("/", 3000);
    await nav(page, "/trailers").click();
    await page.waitForURL("**/trailers");
    await page.goBack();
    await page.waitForURL(base + "/");
    await page.waitForTimeout(ARRIVAL_WAIT);
    await check("Back to home after being scrolled to 3000", page, "/");
    await page.evaluate(() => scrollTo(0, 2000));
    await page.waitForTimeout(500);
    await page.goForward();
    await page.waitForURL("**/trailers");
    await check("Forward to trailers", page, "/trailers");
    await page.close();
  }
} finally {
  await browser.close();
  server?.kill();
}

console.log(failures.length ? `\n${failures.length} FAILED` : "\nall passed");
process.exit(failures.length ? 1 : 0);
