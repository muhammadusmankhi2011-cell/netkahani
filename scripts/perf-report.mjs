// @ts-nocheck
// One-page performance report, headless, at a Retina pixel ratio (the owner's Mac is 2x, where every
// full-screen layer costs four times what a 1x test shows).
//
//   node scripts/perf-report.mjs <url> [--label name] [--cpu 1] [--step 40] [--dpr 2] [--to 9000]
//
// Prints one JSON line: frame times for a whole-page scroll, long tasks, composited layer counts and an
// estimated picture memory at fixed spots (top, mid-push, lobby, a room, the booth), style/layout work
// done during the scroll, running animations, and how many paints happen while nobody touches the page.
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
import { readFileSync } from "node:fs";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright"));
const args = process.argv.slice(2);
const flag = (n, f) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : f; };
const url = args.find((a) => a.startsWith("http"));
const cpu = Number(flag("cpu", 1)), step = Number(flag("step", 40)), dpr = Number(flag("dpr", 2)), to = Number(flag("to", 9000));
const label = flag("label", "run");
const trace = "/private/tmp/claude-503/-Users-usmanmuneeb-Desktop-netkahani/22b416b2-8fa5-4fb0-a36b-0cc4a3c04932/scratchpad/idle-trace.json";

const browser = await chromium.launch({ headless: true, args: ["--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist"] });
const context = await browser.newContext({ viewport: { width: 1536, height: 960 }, deviceScaleFactor: dpr });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(3000);

// Layers at fixed spots.
let layers = [];
await cdp.send("LayerTree.enable");
cdp.on("LayerTree.layerTreeDidChange", (e) => { if (e.layers) layers = e.layers; });
const spots = await page.evaluate(() => {
  const y = (s, o = 0) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top + scrollY + o) : null; };
  return { top: 0, "mid-push": 1700, lobby: 3600, room: y("#action", 700), booth: y("#booth-heading", -200) };
});
const spotStats = {};
for (const [name, at] of Object.entries(spots)) {
  if (at === null) continue;
  await page.evaluate((v) => scrollTo(0, v), at);
  await page.waitForTimeout(1500);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const drawing = layers.filter((l) => l.drawsContent);
  const px = drawing.reduce((s, l) => s + l.width * l.height, 0);
  // Tall layers (the whole page) are only drawn a screen or two at a time, so cap each at 2 screens.
  const near = drawing.reduce((s, l) => s + l.width * Math.min(l.height, 1920), 0);
  spotStats[name] = { layers: layers.length, drawing: drawing.length, estMB: Math.round((px * 4) / 1e6), nearMB: Math.round((near * 4 * dpr * dpr) / 1e6) };
}
await cdp.send("LayerTree.disable");

// Idle paints: five seconds on the hero, no input.
await page.evaluate(() => scrollTo(0, 0));
await page.waitForTimeout(800);
await browser.startTracing(page, { path: trace, categories: ["devtools.timeline"] });
await page.waitForTimeout(5000);
await browser.stopTracing();
const events = JSON.parse(readFileSync(trace, "utf8")).traceEvents ?? [];
const idlePaints = events.filter((e) => e.name === "Paint" && e.ph === "X").length;
const animations = await page.evaluate(() => document.getAnimations().length);

// Whole-page scroll.
if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
await cdp.send("Performance.enable");
const m0 = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
await page.evaluate(() => {
  window.__f = []; window.__l = []; window.__ly = [];
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__l.push(e.duration); window.__ly.push(Math.round(scrollY)); })).observe({ type: "longtask" });
  let last = performance.now();
  const tick = (t) => { window.__f.push(t - last); last = t; window.__r = requestAnimationFrame(tick); };
  window.__r = requestAnimationFrame(tick);
});
await page.mouse.move(768, 480);
for (let y = 0; y < to; y += step) { await page.mouse.wheel(0, step); await page.waitForTimeout(step > 100 ? 8 : 16); }
await page.waitForTimeout(500);
const { f, l, ly } = await page.evaluate(() => { cancelAnimationFrame(window.__r); return { f: window.__f.slice(1), l: window.__l, ly: window.__ly }; });
const m1 = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
await browser.close();

const fr = f.filter((x) => x < 400).sort((a, b) => a - b);
const q = (p) => fr[Math.min(fr.length - 1, Math.floor(fr.length * p))] ?? 0;
const d = (k) => Math.round((m1[k] - m0[k]) * (k.endsWith("Duration") ? 1000 : 1));
console.log(JSON.stringify({
  label, dpr, cpu, step,
  frames: fr.length, medianMs: +q(0.5).toFixed(1), p95Ms: +q(0.95).toFixed(1), slowOver25: fr.filter((x) => x > 25).length, badOver50: fr.filter((x) => x > 50).length,
  longTasks: l.length, longTaskAtScrollY: ly, longTaskMs: Math.round(l.reduce((a, b) => a + b, 0)),
  layoutCount: d("LayoutCount"), recalcStyleCount: d("RecalcStyleCount"), layoutMs: d("LayoutDuration"), recalcMs: d("RecalcStyleDuration"), taskMs: d("TaskDuration"),
  idlePaints5s: idlePaints, animationsRunning: animations, spots: spotStats,
}));
