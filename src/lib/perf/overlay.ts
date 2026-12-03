/**
 * The performance panel (?perf=1). Plain DOM, no React, so measuring the page
 * does not make the page re-render. This file is only downloaded when the
 * panel is asked for (PerfOverlay imports it on demand).
 */
export function startOverlay(): () => void {
  const box = document.createElement("pre");
  box.dataset.perfOverlay = "";
  box.setAttribute("aria-hidden", "true");
  box.style.cssText =
    "position:fixed;left:8px;bottom:8px;z-index:200;margin:0;padding:10px 12px;font:12px/1.5 ui-monospace,Menlo,monospace;color:#f4efe6;background:#0b1020;border:1px solid #e6b450;border-radius:4px;pointer-events:none;white-space:pre";
  document.body.append(box);

  const frames: Array<[at: number, gap: number]> = [];
  let longTasks = 0;
  let observer: PerformanceObserver | undefined;
  // Safari has no long-task list; the line then says so.
  const hasLongTasks = PerformanceObserver.supportedEntryTypes?.includes("longtask") ?? false;
  if (hasLongTasks) {
    observer = new PerformanceObserver((list) => (longTasks += list.getEntries().length));
    observer.observe({ type: "longtask", buffered: true });
  }

  let raf = 0;
  let last = performance.now();
  let painted = 0;
  let text = "";
  const tick = (now: number) => {
    frames.push([now, now - last]);
    last = now;
    while (frames.length && now - frames[0][0] > 2000) frames.shift();
    // Redraw the panel four times a second: often enough to read, cheap enough not to disturb.
    if (now - painted > 250) {
      painted = now;
      text = report(frames.map(([, gap]) => gap), hasLongTasks ? longTasks : null);
      box.textContent = text;
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  const copy = (event: KeyboardEvent) => {
    if (event.key.toLowerCase() !== "p" || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
    const full = `${text}\nwindow ${innerWidth}x${innerHeight} @${devicePixelRatio}x\n${navigator.userAgent}`;
    navigator.clipboard.writeText(full).then(
      () => (box.textContent = `${text}\nCopied. Paste it into the chat.`),
      () => console.log(full),
    );
  };
  window.addEventListener("keydown", copy);

  return () => {
    cancelAnimationFrame(raf);
    observer?.disconnect();
    window.removeEventListener("keydown", copy);
    box.remove();
  };
}

function report(gaps: number[], longTasks: number | null): string {
  const sorted = [...gaps].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] || 16.7;
  const mean = gaps.reduce((a, b) => a + b, 0) / Math.max(1, gaps.length);
  const page = document.documentElement.scrollHeight - innerHeight;
  const track = document.querySelector<HTMLElement>('[data-rail="street"]');
  const story = track && track.offsetHeight > innerHeight ? Math.min(1, Math.max(0, -track.getBoundingClientRect().top / (track.offsetHeight - innerHeight))) : null;
  const canvas = document.querySelector<HTMLCanvasElement>("canvas[data-frames]");
  const moving = document.querySelectorAll('[style*="will-change: transform"], [style*="will-change: opacity"]').length;
  return [
    `FPS          ${(1000 / mean).toFixed(0)}  (screen about ${(1000 / median).toFixed(0)} Hz)`,
    `worst frame  ${Math.max(0, ...gaps).toFixed(0)} ms in the last 2 s`,
    `long tasks   ${longTasks ?? "not reported by this browser"}`,
    `quality      ${document.documentElement.dataset.quality ?? "?"}${document.documentElement.dataset.qualityForced ? " (forced)" : ""}`,
    `why          ${document.documentElement.dataset.qualityWhy ?? "never lowered"}`,
    `layers       ${moving} moving (browser hides the real count)`,
    canvas ? `frames       ${canvas.dataset.frames}` : "frames       no canvas on this screen",
    `scroll       page ${page > 0 ? ((scrollY / page) * 100).toFixed(0) : 0}%${story === null ? "" : `, story ${(story * 100).toFixed(0)}%`}`,
    "P copies these numbers",
  ].join("\n");
}
