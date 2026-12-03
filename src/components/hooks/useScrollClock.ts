"use client";

import type { RefObject } from "react";
import { useScroll, useTransform, type MotionValue, type UseScrollOptions } from "motion/react";

/**
 * How far an element has scrolled through the screen, 0 to 1, for driving other motion values.
 *
 * Why not use Motion's useScroll directly: Motion turns every style that follows it into its own
 * browser scroll animation. The browser then re-checks each of those on every frame, including the
 * ones that are hidden and waiting their turn (the story has dozens). Passing the value through a
 * function keeps it as one JavaScript number, and Motion then writes a style only when that style
 * actually changes.
 */
export function useScrollClock(target: RefObject<HTMLElement | null>, offset: UseScrollOptions["offset"]): MotionValue<number> {
  const { scrollYProgress } = useScroll({ target, offset });
  return useTransform(scrollYProgress, (value) => value);
}
