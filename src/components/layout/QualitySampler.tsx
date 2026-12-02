"use client";

import { useEffect } from "react";

/**
 * Watches how smooth scrolling is and steps the page down the quality ladder
 * (high, then medium, then low; see lib/quality.ts) when it is slow. Each
 * check is a 2.5 second window that starts at a scroll input (idle frames
 * say nothing); a window averaging over 20ms a frame steps down one tier
 * (two tiers when it averages over 32ms: that device is far off). After a
 * step down it checks again in the new tier, so a device that is still slow
 * ends at low. The tier is remembered for the tab (sessionStorage) so it
 * never flips back and forth. Does nothing when the tier was forced with ?quality=.
 */
export function QualitySampler() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.qualityForced || root.dataset.quality === "low") return;
    let raf = 0;
    let removeListeners = () => {};

    const watch = () => {
      let started = false;
      const gaps: number[] = [];
      const begin = () => {
        if (started) return;
        started = true;
        let last = performance.now();
        const startedAt = last;
        const tick = (now: number) => {
          // Ignore long pauses (tab switched away, scrolling stopped): they are not slow frames.
          if (now - last < 120) gaps.push(now - last);
          last = now;
          if (now - startedAt < 2500) {
            raf = requestAnimationFrame(tick);
            return;
          }
          const mean = gaps.reduce((a, b) => a + b, 0) / Math.max(1, gaps.length);
          if (gaps.length > 30 && mean > 20) {
            const tier = root.dataset.quality === "medium" || mean > 32 ? "low" : "medium";
            root.dataset.quality = tier;
            try {
              sessionStorage.setItem("nk-quality", tier);
            } catch {}
            if (tier === "medium") watch();
          }
        };
        raf = requestAnimationFrame(tick);
      };
      const events = ["wheel", "touchmove", "keydown"] as const;
      events.forEach((e) => window.addEventListener(e, begin, { passive: true, once: true }));
      removeListeners = () => events.forEach((e) => window.removeEventListener(e, begin));
    };
    watch();
    return () => {
      cancelAnimationFrame(raf);
      removeListeners();
    };
  }, []);
  return null;
}
