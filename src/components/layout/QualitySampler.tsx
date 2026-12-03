"use client";

import { useEffect } from "react";
import { createJudge, QUALITY_KEY, QUALITY_MEMORY_MS, QUALITY_VERSION, SAMPLING, TIER_ORDER, type Quality, type Rating } from "@/lib/quality";
import { framesDownloading } from "@/lib/story/frameStore";

/** How far through the opening story the page is, as a percentage, for the note about why a tier dropped. */
function storyPercent(): number {
  const track = document.querySelector<HTMLElement>('[data-rail="street"]');
  const distance = track ? track.offsetHeight - window.innerHeight : 0;
  return distance > 0 ? Math.round(Math.min(1, Math.max(0, -track!.getBoundingClientRect().top / distance)) * 100) : 100;
}

/**
 * Watches frame times while the page is scrolling (by hand or by the Autopilot) and steps down one
 * quality tier when they stay bad (the rule is createJudge in lib/quality.ts). Idle frames are not
 * counted, nor are frames while the story's pictures are still loading. Dropping a tier never touches
 * the scroll position. Does nothing when the tier was forced with ?quality=.
 */
export function QualitySampler() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.qualityForced) return;
    const judge = createJudge();
    let readyAt = performance.now() + SAMPLING.settleMs;
    let scrolledAt = 0;
    let last = 0;
    let raf = 0;

    const drop = (share: number) => {
      const from = TIER_ORDER.indexOf(root.dataset.quality as Quality);
      if (from <= 0) return;
      const tier = TIER_ORDER[from - 1];
      const why = `to ${tier} at story ${storyPercent()}%, ${Math.round(share * 100)}% of frames late for ${(SAMPLING.windowMs * SAMPLING.badWindows) / 1000} s`;
      root.dataset.quality = tier;
      root.dataset.qualityWhy = why;
      readyAt = performance.now() + SAMPLING.settleMs;
      const rating: Rating = { tier, until: Date.now() + QUALITY_MEMORY_MS, v: QUALITY_VERSION, why };
      try {
        localStorage.setItem(QUALITY_KEY, JSON.stringify(rating));
      } catch {
        // Private browsing can refuse storage; the tier still applies to this visit.
      }
    };

    const tick = (now: number) => {
      const gap = now - last;
      last = now;
      // Scrolling has stopped: so does the watching, until the next scroll.
      if (now - scrolledAt > 200) {
        raf = 0;
        return;
      }
      if (now < readyAt || document.hidden || framesDownloading()) judge.discard();
      else {
        const share = judge.add(gap);
        if (share !== null) drop(share);
      }
      raf = requestAnimationFrame(tick);
    };

    const scrolled = () => {
      scrolledAt = performance.now();
      if (raf || root.dataset.quality === TIER_ORDER[0]) return;
      last = scrolledAt;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", scrolled, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scrolled);
    };
  }, []);
  return null;
}
