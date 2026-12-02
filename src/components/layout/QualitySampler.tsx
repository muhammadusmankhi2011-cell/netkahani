"use client";

import { useEffect } from "react";

/**
 * Watches how smooth the first seconds of scrolling are and, if frames are
 * slow (average over 20ms), drops the page to the low tier for the rest of
 * the visit (remembered in sessionStorage, so it never flips back and forth).
 * It starts only after the first scroll input: idle frames say nothing.
 * Does nothing when the tier was forced with ?quality=.
 */
export function QualitySampler() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.qualityForced || root.dataset.quality === "low") return;
    let raf = 0;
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
          root.dataset.quality = "low";
          try {
            sessionStorage.setItem("nk-quality", "low");
          } catch {}
        }
      };
      raf = requestAnimationFrame(tick);
    };
    const events = ["wheel", "touchmove", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, begin, { passive: true, once: true }));
    return () => {
      cancelAnimationFrame(raf);
      events.forEach((e) => window.removeEventListener(e, begin));
    };
  }, []);
  return null;
}
