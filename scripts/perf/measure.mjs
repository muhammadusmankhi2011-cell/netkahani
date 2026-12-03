// @ts-nocheck
// The performance measurement. Headless only: no window opens.
//
//   node scripts/perf/measure.mjs http://127.0.0.1:3200/ --out design/progress/perf-before.json [--runs 5]
//
// Start a PRODUCTION server first (dev mode is far slower and says nothing useful). For each of three Mac
// window sizes at 2x pixels, with and without a 4x slower processor, it scrolls the page `runs` times with
// the same script. Then it records one trace per size (graphics work per scroll position) and counts
// compositor layers every 5%.
import { readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir, loadavg } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import { GPU_ARGS, VIEWPORTS, openPage, scrollPart, stats, metrics } from "./lib.mjs";

const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const url = args.find((a) => a.startsWith("http")) ?? "http://127.0.0.1:3200/";
const runs = Number(flag("runs", 5));
const out = flag("out", "perf.json");
// --sizes 1792x906,... measures only those window sizes.
const sizes = flag("sizes", null)?.split(",");
const viewports = sizes ? VIEWPORTS.filter((v) => sizes.includes(`${v.width}x${v.height}`)) : VIEWPORTS;
const PARTS = ["story", "rest"];
const browser = await chromium.launch({ headless: true, channel: "chromium", args: GPU_ARGS });
const result = { url, runs, date: new Date().toISOString(), load: loadavg()[0], timing: [], trace: [], layers: [] };

for (const viewport of viewports) {
  for (const cpu of [1, 4]) {
    const frames = { story: {}, rest: {} };
    const perRun = [];
    for (let run = 0; run < runs; run++) {
      const { context, page, cdp } = await openPage(browser, url, { viewport, cpu });
      await cdp.send("Performance.enable");
      const row = {};
      for (const part of PARTS) {
        const before = await metrics(cdp);
        const { frames: list, long } = await scrollPart(page, part);
        const after = await metrics(cdp);
        const gaps = list.map(([, gap]) => gap);
        for (const [bucket, gap] of list) (frames[part][bucket] ??= { gaps: [], long: 0 }).gaps.push(gap);
        for (const [bucket] of long) if (frames[part][bucket]) frames[part][bucket].long++;
        row[part] = {
          ...stats(gaps),
          longTasks: long.length,
          longMs: long.reduce((a, [, ms]) => a + ms, 0),
          styleRecalcs: Math.round(after.RecalcStyleCount - before.RecalcStyleCount),
          styleMs: Math.round((after.RecalcStyleDuration - before.RecalcStyleDuration) * 1000),
          layouts: Math.round(after.LayoutCount - before.LayoutCount),
          mainMs: Math.round((after.TaskDuration - before.TaskDuration) * 1000),
        };
      }
      perRun.push(row);
      await context.close();
      console.log(`${viewport.width}x${viewport.height} cpu${cpu} run ${run + 1}: story median ${row.story.median} p95 ${row.story.p95} long ${row.story.longTasks}; rest p95 ${row.rest.p95} long ${row.rest.longTasks}`);
    }
    // Median and worst of each number across the runs.
    const summary = {};
    for (const part of PARTS) {
      summary[part] = {};
      for (const key of Object.keys(perRun[0][part])) {
        const values = perRun.map((r) => r[part][key]).sort((a, b) => a - b);
        summary[part][key] = { median: values[Math.floor(values.length / 2)], worst: values.at(-1) };
      }
    }
    const buckets = Object.fromEntries(PARTS.map((part) => [part, Object.fromEntries(Object.entries(frames[part]).map(([b, v]) => [b, { ...stats(v.gaps), long: +(v.long / runs).toFixed(1) }]))]));
    result.timing.push({ viewport: `${viewport.width}x${viewport.height}`, cpu, summary, buckets });
    writeFileSync(out, JSON.stringify(result));
  }

  // One trace: where the graphics work goes, by scroll position.
  {
    console.log("tracing", viewport.width);
    const { context, page } = await openPage(browser, url, { viewport });
    const file = join(tmpdir(), "nk-perf-trace.json");
    await browser.startTracing(page, { path: file, categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "cc", "gpu", "viz", "toplevel"] });
    for (const part of PARTS) await scrollPart(page, part);
    console.log("stopping trace");
    await browser.stopTracing();
    console.log("reading trace", Math.round(statSync(file).size / 1e6), "MB");
    result.trace.push({ viewport: `${viewport.width}x${viewport.height}`, buckets: readTrace(file) });
    unlinkSync(file);
    await context.close();
  }

  // Layers at every 5%.
  {
    console.log("layers", viewport.width);
    const { context, page, cdp } = await openPage(browser, url, { viewport });
    let layers = [];
    await cdp.send("LayerTree.enable");
    cdp.on("LayerTree.layerTreeDidChange", (e) => e.layers && (layers = e.layers));
    const spots = await page.evaluate(() => {
      const track = document.querySelector('[data-rail="street"]');
      const storyEnd = track.offsetHeight - innerHeight;
      const end = document.documentElement.scrollHeight - innerHeight;
      const steps = Array.from({ length: 21 }, (_, i) => i * 5);
      return [
        ...steps.map((p) => ["story", p, Math.round((storyEnd * p) / 100)]),
        ...steps.slice(1).map((p) => ["rest", p, Math.round(storyEnd + ((end - storyEnd) * p) / 100)]),
      ];
    });
    const rows = [];
    for (const [part, percent, y] of spots) {
      await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y);
      await page.waitForTimeout(500);
      const drawing = layers.filter((l) => l.drawsContent);
      const dpr = 2;
      const cap = viewport.height * 2;
      const mb = drawing.reduce((s, l) => s + Math.min(l.height, cap) * Math.min(l.width, viewport.width * 2) * 4 * dpr * dpr, 0) / 1e6;
      const tallest = Math.max(0, ...drawing.map((l) => Math.round(l.height)));
      rows.push({ part, percent, layers: drawing.length, estMB: Math.round(mb), tallest });
    }
    result.layers.push({ viewport: `${viewport.width}x${viewport.height}`, rows });
    await context.close();
  }
  writeFileSync(out, JSON.stringify(result));
}
await browser.close();
writeFileSync(out, JSON.stringify(result));
console.log("wrote", out);

/** Sums raster, graphics-chip and main-thread time between the position marks. Per frame, in ms. */
function readTrace(file) {
  const raw = JSON.parse(readFileSync(file, "utf8"));
  const events = raw.traceEvents ?? raw;
  const threads = new Map();
  for (const e of events) if (e.ph === "M" && e.name === "thread_name") threads.set(`${e.pid}:${e.tid}`, e.args.name);
  const marks = events.filter((e) => e.name === "TimeStamp" && e.args?.data?.message?.startsWith("nk:")).map((e) => [e.ts, e.args.data.message.slice(3)]).sort((a, b) => a[0] - b[0]);
  const buckets = {};
  const kinds = {
    raster: (e) => e.name === "RasterTask",
    gpu: (e) => e.name === "GPUTask",
    decode: (e) => e.name === "ImageDecodeTask",
    main: (e) => e.name === "RunTask" && threads.get(`${e.pid}:${e.tid}`) === "CrRendererMain",
    composite: (e) => e.name === "RunTask" && /^(Compositor|VizCompositorThread)$/.test(threads.get(`${e.pid}:${e.tid}`) ?? ""),
  };
  const find = (ts) => {
    let lo = 0, hi = marks.length - 1, found = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (marks[mid][0] <= ts) { found = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return found < 0 || marks[found][1].endsWith(":end") ? null : marks[found][1];
  };
  for (let i = 0; i < marks.length - 1; i++) {
    const [ts, name] = marks[i];
    if (name.endsWith(":end")) continue;
    const b = (buckets[name] ??= { ms: 0, raster: 0, gpu: 0, decode: 0, main: 0, composite: 0 });
    b.ms += (marks[i + 1][0] - ts) / 1000;
  }
  for (const e of events) {
    if (e.ph !== "X" || !e.dur) continue;
    const name = find(e.ts);
    if (!name || !buckets[name]) continue;
    for (const [kind, test] of Object.entries(kinds)) if (test(e)) buckets[name][kind] += e.dur / 1000;
  }
  for (const b of Object.values(buckets)) {
    const frames = Math.max(1, b.ms / 16.7);
    for (const kind of Object.keys(kinds)) b[kind] = +(b[kind] / frames).toFixed(2);
    b.ms = Math.round(b.ms);
  }
  return buckets;
}
