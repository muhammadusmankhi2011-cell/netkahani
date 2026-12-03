// @ts-nocheck
// Measures the real Autopilot tour on a running production site, headless (no window opens).
// Records where the page is on every frame, then prints a table: per part of the tour, how long it
// took, how far it scrolled and how fast (pixels per second).
//
//   node scripts/perf/tour-pace.mjs http://127.0.0.1:3000 [width] [height]
import { chromium } from "playwright";
import { GPU_ARGS } from "./lib.mjs";

const url = process.argv[2] ?? "http://127.0.0.1:3000";
const width = Number(process.argv[3] ?? 1440);
const height = Number(process.argv[4] ?? 900);

const browser = await chromium.launch({ headless: true, args: GPU_ARGS });
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(3500);

// Every frame: the clock, the scroll position and which part the tour says it is on.
await page.evaluate(() => {
  const log = [];
  window.__tourLog = log;
  const tick = (now) => {
    log.push({ t: now, y: window.scrollY, id: document.documentElement.dataset.tourAt ?? "" });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
const start = page.getByRole("button", { name: "Take the tour" });
const bar = page.getByRole("group", { name: "Tour controls" });
for (let i = 0; i < 20; i++) {
  await start.click();
  if (await bar.isVisible()) break;
  await page.waitForTimeout(500);
}
await bar.waitFor({ state: "hidden", timeout: 200_000 });
const log = await page.evaluate(() => window.__tourLog);
await browser.close();

const moving = log.filter((f) => f.id !== "");
const t0 = moving[0].t;
const parts = [];
for (const f of moving) {
  if (!parts.length || parts.at(-1).id !== f.id) parts.push({ id: f.id, frames: [] });
  parts.at(-1).frames.push(f);
}
const rows = parts.slice(0, -1).map((p, i) => {
  const next = parts[i + 1].frames[0];
  const seconds = (next.t - p.frames[0].t) / 1000;
  const pixels = next.y - p.frames[0].y;
  // The slowest and fastest half-second inside the part, to show stop-and-go.
  const speeds = [];
  for (let j = 0; j < p.frames.length; j++) {
    const k = p.frames.findIndex((f, n) => n > j && f.t - p.frames[j].t >= 500);
    if (k < 0) break;
    speeds.push(((p.frames[k].y - p.frames[j].y) / (p.frames[k].t - p.frames[j].t)) * 1000);
  }
  return { id: p.id, seconds, pixels, speed: pixels / seconds, min: Math.min(...speeds), max: Math.max(...speeds) };
});
const total = (moving.at(-1).t - t0) / 1000;
const fps = moving.length / total;
console.log(`viewport ${width}x${height}, total ${total.toFixed(1)} s, ${fps.toFixed(0)} frames a second`);
console.log("| part | seconds | pixels | px/s | parts/s | slowest px/s | fastest px/s |");
console.log("|---|---:|---:|---:|---:|---:|---:|");
for (const r of rows)
  console.log(`| ${r.id} | ${r.seconds.toFixed(1)} | ${Math.round(r.pixels)} | ${Math.round(r.speed)} | ${(1 / r.seconds).toFixed(2)} | ${Math.round(r.min)} | ${Math.round(r.max)} |`);
