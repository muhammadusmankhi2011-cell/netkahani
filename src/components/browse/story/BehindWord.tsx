"use client";

import { motion, useTransform } from "motion/react";
import { useQuality } from "@/components/hooks/useQuality";
import { useStory } from "./StoryTrack";
import { TOUR } from "./timeline";

/**
 * "Every story starts with a trailer", in giant outlined letters, sliding
 * across the sky from right to left as you walk in. It sits in the sky plane,
 * under the town plane, so the cinema and the roofs cover the lower part of
 * the letters and the line really does pass behind the building. One
 * transform and one opacity, no filter; the outline is painted once.
 * Decoration (the same words are the page's headline): aria-hidden. Not
 * drawn on phones, with reduced motion, or in the low quality tier.
 */
export function BehindWord() {
  const { progress, pinned } = useStory();
  const quality = useQuality();
  const [a, b] = TOUR.behind;
  // x is a share of the line's own width: from just off the right edge to fully off the left.
  const x = useTransform(progress, [a, b], ["72%", "-140%"]);
  const opacity = useTransform(progress, [a, a + 0.04, b - 0.07, b], [0, 0.9, 0.9, 0]);
  const display = useTransform(progress, (p) => (p > a - 0.004 && p < b + 0.004 ? "block" : "none"));
  if (!pinned || quality !== "high") return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute top-[39%] left-0 font-display leading-none font-semibold tracking-[-0.02em] whitespace-nowrap text-transparent"
      style={{ x, opacity, display, fontSize: "9.5cqw", WebkitTextStroke: "2px rgb(243 213 138 / 0.65)", willChange: "transform, opacity" }}
    >
      Every story starts with a trailer
    </motion.div>
  );
}
