"use client";

import { useEffect } from "react";
import { QUALITY_KEY, QUALITY_MEMORY_MS } from "@/lib/quality";

/**
 * Watches how smooth scrolling is and steps the page down the quality ladder (high, then medium, then
 * low; see lib/quality.ts) when it is slow. A check is a 2.5 second window that starts when you first
 * scroll, or when the Autopilot tour starts (idle frames say nothing). A window is slow when its frames
 * average over 20 ms, or more than one in six takes over 25 ms; very slow (over 32 ms on average) drops
 * two steps. During the tour it keeps checking, window after window. Dropping a tier never touches the
 * scroll position. Does nothing when the tier was forced with ?quality=.
 */
export function QualitySampler() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.qualityForced) return;
    let raf = 0;
    let busy = false;
    let touring = false;

    const sample = () => {
      if (busy || root.dataset.quality === "low") return;
      busy = true;
      const gaps: number[] = [];
      let last = performance.now();
      const startedAt = last;
      const tick = (now: number) => {
        // Ignore long pauses (tab switched away): they are not slow frames.
        if (now - last < 120) gaps.push(now - last);
        last = now;
        if (now - startedAt < 2500) {
          raf = requestAnimationFrame(tick);
          return;
        }
        busy = false;
        const mean = gaps.reduce((a, b) => a + b, 0) / Math.max(1, gaps.length);
        const slow = gaps.filter((gap) => gap > 25).length / Math.max(1, gaps.length);
        if (gaps.length > 30 && (mean > 20 || slow > 1 / 6)) {
          const tier = root.dataset.quality === "medium" || mean > 32 ? "low" : "medium";
          root.dataset.quality = tier;
          try {
            localStorage.setItem(QUALITY_KEY, JSON.stringify({ tier, until: Date.now() + QUALITY_MEMORY_MS }));
          } catch {
            // Private browsing can refuse storage; the tier still applies to this visit.
          }
          sample();
        } else if (touring && document.querySelector("[data-autopilot-bar]")) sample();
      };
      raf = requestAnimationFrame(tick);
    };

    const events = ["wheel", "touchmove", "keydown"] as const;
    const first = () => {
      events.forEach((name) => window.removeEventListener(name, first));
      sample();
    };
    events.forEach((name) => window.addEventListener(name, first, { passive: true }));
    const tour = () => {
      touring = true;
      sample();
    };
    window.addEventListener("nk:tour", tour);
    return () => {
      cancelAnimationFrame(raf);
      events.forEach((name) => window.removeEventListener(name, first));
      window.removeEventListener("nk:tour", tour);
    };
  }, []);
  return null;
}
