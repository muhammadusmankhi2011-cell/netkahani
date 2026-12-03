// Fails if scrolling the home page gets clearly more expensive than it was on 2026-12-03.
// Close other heavy apps before running: a busy computer drops frames whatever the code does.
// Needs a TMDB key (without films most of the page is missing and the numbers mean nothing).
import { existsSync, readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import { VIEWPORTS, openPage, scrollPart, stats, metrics } from "../scripts/perf/lib.mjs";

const hasKey = Boolean(process.env.TMDB_API_KEY) || (existsSync(".env.local") && /^TMDB_API_KEY=.+/m.test(readFileSync(".env.local", "utf8")));
test.skip(!hasKey, "needs TMDB_API_KEY");

/**
 * The limits, each with the value measured when it was set (1440x900, 2x pixels, full speed, on a
 * MacBookPro16,1). Counts barely move between runs, so their margin is small; times get a wide one.
 * Raise a limit only after finding out why the number grew.
 */
const LIMIT = {
  medianFrameMs: 17.5, // measured 16.7 (60 a second)
  p95FrameMs: 34, // measured 16.8
  worstFrameMs: 100, // measured 33.4
  longTasks: 2, // measured 0
  // Share of story frames over 25 ms. The p95 limit alone would pass a page running at about 41 a second.
  lateShare: 15, // measured under 3% on a quiet machine (2880-wide frames)
  decodedMB: 360, // decoded street pictures held at once; the cache is set to 340
  story: { styleRecalcs: 700, styleMs: 500 }, // measured 576 and 220
  rest: { styleRecalcs: 950, styleMs: 900 }, // measured 734 and 408
  topLayers: 40, // measured 32
  doorwayMB: 400, // measured 324 (estimate from layer sizes)
  restingRecalcs: 5, // measured 0 over 3 seconds
};

const url = (base) => `${base}/?quality=high`; // forced, so a slow moment cannot quietly drop the tier and pass

for (const viewport of [VIEWPORTS[0], VIEWPORTS[2]]) {
test(`scrolling stays smooth and cheap at ${viewport.width}x${viewport.height}`, async ({ browser, baseURL }) => {
  const { context, page, cdp } = await openPage(browser, url(baseURL), { viewport });
  // The sharpest pictures the screen asks for must really be in use, or the numbers mean nothing.
  await expect(page.locator("[data-story-canvas]")).toHaveAttribute("data-frames", /files (tall 2880|wide (2880|3600))/, { timeout: 20_000 });
  // One pass to warm up. The first time a brand-new browser draws the lobby's cards it can stall for a
  // tenth of a second or two; a browser you use every day has that prepared already.
  await scrollPart(page, "story");
  await cdp.send("Performance.enable");
  for (const part of ["story", "rest"]) {
    const before = await metrics(cdp);
    const { frames, long } = await scrollPart(page, part);
    if (part === "story") {
      const decoded = Number((await page.locator("[data-story-canvas]").getAttribute("data-frames"))?.match(/(\d+) MB/)?.[1] ?? 0);
      expect.soft(decoded, "decoded street pictures (MB)").toBeLessThanOrEqual(LIMIT.decodedMB);
    }
    const after = await metrics(cdp);
    const time = stats(frames.map(([, gap]) => gap));
    const recalcs = after.RecalcStyleCount - before.RecalcStyleCount;
    const styleMs = Math.round((after.RecalcStyleDuration - before.RecalcStyleDuration) * 1000);
    const late = +((100 * time.over25) / time.n).toFixed(1);
    console.log(`${part}: median ${time.median} p95 ${time.p95} worst ${time.worst} ms, late ${late}%, long tasks ${long.length}, style recalcs ${recalcs} (${styleMs} ms)`);
    expect.soft(time.median, `${part}: median frame`).toBeLessThanOrEqual(LIMIT.medianFrameMs);
    expect.soft(time.p95, `${part}: 95th percentile frame`).toBeLessThanOrEqual(LIMIT.p95FrameMs);
    expect.soft(time.worst, `${part}: worst frame`).toBeLessThanOrEqual(LIMIT.worstFrameMs);
    if (part === "story") expect.soft(late, `${part}: share of late frames`).toBeLessThanOrEqual(LIMIT.lateShare);
    expect.soft(long.length, `${part}: long tasks`).toBeLessThanOrEqual(LIMIT.longTasks);
    expect.soft(recalcs, `${part}: style recalculations`).toBeLessThanOrEqual(LIMIT[part].styleRecalcs);
    expect.soft(styleMs, `${part}: time in style work`).toBeLessThanOrEqual(LIMIT[part].styleMs);
  }
  await context.close();
});
}

test("the picture layers stay small", async ({ browser, baseURL }) => {
  const { context, page, cdp } = await openPage(browser, url(baseURL));
  let layers = [];
  cdp.on("LayerTree.layerTreeDidChange", (event) => event.layers && (layers = event.layers));
  await cdp.send("LayerTree.enable");
  const at = async (fraction) => {
    // A small step first, so the browser always has a change to report.
    for (const nudge of [40, 0]) {
      await page.evaluate(([f, n]) => scrollTo({ top: (document.querySelector('[data-rail="street"]').offsetHeight - innerHeight) * f + n, behavior: "instant" }), [fraction, nudge]);
      await page.waitForTimeout(600);
    }
    return layers.filter((layer) => layer.drawsContent);
  };
  const top = await at(0);
  const door = await at(0.45);
  // 4 bytes a pixel at 2x; a layer taller than two screens only ever holds the part near the screen.
  const mb = Math.round(door.reduce((sum, l) => sum + Math.min(l.height, 1800) * Math.min(l.width, 2880) * 16, 0) / 1e6);
  console.log(`layers at the top ${top.length}; at the doorway ${door.length}, about ${mb} MB`);
  expect(top.length).toBeGreaterThan(0);
  expect.soft(top.length, "layers at the top").toBeLessThanOrEqual(LIMIT.topLayers);
  expect.soft(mb, "picture memory at the doorway (MB)").toBeLessThanOrEqual(LIMIT.doorwayMB);
  await context.close();
});

test("the page falls asleep when nobody is doing anything", async ({ browser, baseURL }) => {
  const { context, page, cdp } = await openPage(browser, url(baseURL));
  await cdp.send("Performance.enable");
  await expect(page.locator("html")).toHaveAttribute("data-resting", "", { timeout: 15_000 });
  const before = await metrics(cdp);
  await page.waitForTimeout(3000);
  const after = await metrics(cdp);
  expect(after.RecalcStyleCount - before.RecalcStyleCount).toBeLessThanOrEqual(LIMIT.restingRecalcs);
  await page.mouse.move(200, 200);
  await page.mouse.move(260, 220);
  await expect(page.locator("html")).not.toHaveAttribute("data-resting", "");
  await context.close();
});
