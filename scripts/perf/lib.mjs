// @ts-nocheck
// Shared by the measuring script and the guard test, so "before", "after" and the test all scroll the page
// in exactly the same way.

export const GPU_ARGS = ["--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist"];
// The last one is the owner's Chrome window.
export const VIEWPORTS = [{ width: 1440, height: 900 }, { width: 1512, height: 982 }, { width: 1792, height: 906 }];

/** A fresh page that has loaded and settled. */
export async function openPage(browser, url, { viewport = VIEWPORTS[0], dpr = 2, cpu = 1 } = {}) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: dpr });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await page.goto(url, { waitUntil: "load" });
  await page.waitForTimeout(3500);
  if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  return { context, page, cdp };
}

/**
 * Scrolls the page from inside the page: a fixed number of pixels on every animation frame, so a slow
 * frame never changes which positions are visited. Records the time of each frame against where it was.
 * part "story" is the pinned opening (street to lobby); "rest" is everything after it.
 * Buckets are 5% steps of that part.
 */
/** `speed` is the story's scroll step in pixels a frame: 16 is a brisk scroll, 4 about the tour's pace. */
export function scrollPart(page, part, speed = 16) {
  return page.evaluate(async ([part, speed]) => {
    const track = document.querySelector('[data-rail="street"]');
    const storyEnd = Math.round(track.getBoundingClientRect().top + scrollY + track.offsetHeight - innerHeight);
    const pageEnd = () => document.documentElement.scrollHeight - innerHeight;
    const from = part === "story" ? 0 : storyEnd;
    const restEnd = pageEnd();
    const step = part === "story" ? speed : 32;
    const bucketOf = (y) => {
      const t = part === "story" ? y / storyEnd : (y - storyEnd) / Math.max(1, restEnd - storyEnd);
      return Math.min(95, Math.max(0, Math.floor(t * 20) * 5));
    };
    window.scrollTo({ top: from, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 700));

    const frames = [];
    const long = [];
    let bucket = bucketOf(from);
    const observer = new PerformanceObserver((list) => list.getEntries().forEach((e) => long.push([bucket, Math.round(e.duration)])));
    observer.observe({ type: "longtask" });
    await new Promise((done) => {
      let y = from;
      let last = performance.now();
      let marked = -1;
      const tick = (now) => {
        frames.push([bucket, now - last]);
        last = now;
        const end = part === "story" ? storyEnd : pageEnd();
        if (y >= end) return done();
        y = Math.min(end, y + step);
        window.scrollTo({ top: y, behavior: "instant" });
        bucket = bucketOf(y);
        // A mark in the trace, so graphics work can be sorted by scroll position too.
        if (bucket !== marked) console.timeStamp(`nk:${part}:${(marked = bucket)}`);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    console.timeStamp(`nk:${part}:end`);
    await new Promise((r) => setTimeout(r, 300));
    observer.disconnect();
    return { frames: frames.slice(1), long };
  }, [part, speed]);
}

export function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const at = (p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] ?? 0;
  return {
    n: sorted.length,
    median: +at(0.5).toFixed(1),
    p95: +at(0.95).toFixed(1),
    worst: +at(1).toFixed(1),
    over25: sorted.filter((v) => v > 25).length,
  };
}

export async function metrics(cdp) {
  const { metrics: list } = await cdp.send("Performance.getMetrics");
  return Object.fromEntries(list.map((m) => [m.name, m.value]));
}
