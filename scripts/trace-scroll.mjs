// @ts-nocheck
// Records a Chromium trace while scrolling and prints where the main thread spent its time.
//   node scripts/trace-scroll.mjs <url> [--from 0] [--to 1800] [--cpu 4] [--width 1440] [--height 900]
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright"));
const args = process.argv.slice(2);
const flag = (n, f) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : f; };
const url = args[0];
const from = Number(flag("from", 0)), to = Number(flag("to", 1800)), cpu = Number(flag("cpu", 4));
const width = Number(flag("width", 1440)), height = Number(flag("height", 900));

const browser = await chromium.launch({ headless: true, args: ["--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist"] });
const context = await browser.newContext({ viewport: { width, height } });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(2500);
if (from) { await page.evaluate((y) => scrollTo(0, y), from); await page.waitForTimeout(1200); }
if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
const traceFile = "/private/tmp/claude-503/-Users-usmanmuneeb-Desktop-netkahani/22b416b2-8fa5-4fb0-a36b-0cc4a3c04932/scratchpad/trace.json";
await browser.startTracing(page, { path: traceFile, categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "cc", "gpu", "blink"] });
await page.mouse.move(width / 2, height / 2);
for (let y = from; y < to; y += 40) { await page.mouse.wheel(0, 40); await page.waitForTimeout(16); }
await page.waitForTimeout(400);
await browser.stopTracing();
await browser.close();

const raw = JSON.parse(readFileSync(traceFile, "utf8"));
const events = raw.traceEvents ?? raw;
const threadNames = new Map();
for (const e of events) if (e.ph === "M" && e.name === "thread_name") threadNames.set(`${e.pid}:${e.tid}`, e.args.name);
const byThread = new Map();
for (const e of events) {
  if (e.ph !== "X" || !e.dur) continue;
  const t = threadNames.get(`${e.pid}:${e.tid}`) ?? "?";
  const m = byThread.get(t) ?? new Map();
  m.set(e.name, (m.get(e.name) ?? 0) + e.dur / 1000);
  byThread.set(t, m);
}
for (const t of ["CrRendererMain", "Compositor", "CompositorTileWorker1", "Chrome_InProcGpuThread", "VizCompositorThread"]) {
  const m = byThread.get(t);
  if (!m) continue;
  const top = [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 9);
  console.log(`\n== ${t}`);
  for (const [n, ms] of top) console.log(`  ${ms.toFixed(0).padStart(6)} ms  ${n}`);
}
