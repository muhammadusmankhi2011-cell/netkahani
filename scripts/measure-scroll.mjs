// @ts-nocheck
// Headless scroll smoothness test (no window opens on the owner's screen).
//
//   node scripts/measure-scroll.mjs <url> [--width 1440] [--height 900] [--from 0] [--to 6000] [--cpu 4] [--label name]
//
// It scrolls the page with real mouse-wheel events (like a trackpad), and
// records the time between every animation frame plus any "long task" (a
// stretch where the page could not respond for over 50ms). A smooth page has
// frames of about 16.7ms. Chromium is started with the GPU flags from the
// project's notes, because without them headless draws in software and
// every number looks 2x worse than a real laptop.
//
// Playwright is not a project dependency; it lives in the npx cache. Set
// PLAYWRIGHT_PATH to point somewhere else.
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const pwPath = process.env.PLAYWRIGHT_PATH ?? join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright");
const { chromium } = require(pwPath);

const args = process.argv.slice(2);
const url = args.find((a) => a.startsWith("http")) ?? "http://localhost:3100/";
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const width = Number(flag("width", 1440));
const height = Number(flag("height", 900));
const to = Number(flag("to", 6000));
const from = Number(flag("from", 0));
const cpu = Number(flag("cpu", 1));
const label = flag("label", "run");
const noGpu = args.includes("--no-gpu");
// Experiments: --css "selector{...}" adds a style tag before scrolling.
const extraCss = flag("css", "");

const browser = await chromium.launch({
  headless: true,
  args: noGpu ? [] : ["--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist"],
});
const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });

await page.goto(url, { waitUntil: "load" });
if (extraCss) await page.addStyleTag({ content: extraCss });
await page.waitForTimeout(2500); // let hydration and images settle

await page.evaluate(() => {
  window.__frames = [];
  window.__long = [];
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) window.__long.push(Math.round(e.duration));
  }).observe({ type: "longtask", buffered: false });
  let last = performance.now();
  const tick = (t) => {
    window.__frames.push(t - last);
    last = t;
    window.__raf = requestAnimationFrame(tick);
  };
  window.__raf = requestAnimationFrame(tick);
});

await page.mouse.move(width / 2, height / 2);
if (from > 0) {
  await page.evaluate((y) => window.scrollTo(0, y), from);
  await page.waitForTimeout(1200);
}
const step = 40;
for (let y = from; y < to; y += step) {
  await page.mouse.wheel(0, step);
  await page.waitForTimeout(16);
}
await page.waitForTimeout(600);

const { frames, long, scrollY } = await page.evaluate(() => {
  cancelAnimationFrame(window.__raf);
  return { frames: window.__frames.slice(1), long: window.__long, scrollY: window.scrollY };
});
await browser.close();

const sorted = [...frames].sort((a, b) => a - b);
const pct = (p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] ?? 0;
const scrolling = frames.filter((f) => f < 400); // ignore the idle wait at the end
const slow = scrolling.filter((f) => f > 25).length;
const bad = scrolling.filter((f) => f > 50).length;
const result = {
  label,
  url,
  size: `${width}x${height}`,
  cpuThrottle: cpu,
  scrolledTo: Math.round(scrollY),
  frames: scrolling.length,
  medianMs: +pct(0.5).toFixed(1),
  p95Ms: +pct(0.95).toFixed(1),
  maxMs: +Math.max(...scrolling).toFixed(1),
  slowFramesOver25ms: slow,
  badFramesOver50ms: bad,
  longTasks: long.length,
  longTaskTotalMs: long.reduce((a, b) => a + b, 0),
};
console.log(JSON.stringify(result));
