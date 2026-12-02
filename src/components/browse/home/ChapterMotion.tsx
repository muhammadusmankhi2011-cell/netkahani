"use client";

import { createContext, use, useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";
import type { SceneMove } from "../scene/scene-kit";

/**
 * Scroll motion for a chapter scene on the home page. The section measures
 * its own trip through the screen (0 = its top meets the bottom of the
 * screen, 1 = its bottom leaves the top). Every plane drifts by its depth,
 * and planes with a `move` play their scene's signature (the truck drives,
 * the kites climb). A pinned chapter is a taller track whose stage sticks
 * for a while (CSS: .nk-chapter-track in globals.css), so its signature
 * plays out while the scene holds still on screen.
 *
 * Tablet and up with motion allowed only (checked live); otherwise every
 * plane rests and the scene is a still picture.
 */
type State = { progress: MotionValue<number>; enabled: boolean };
const Ctx = createContext<State | null>(null);
const QUERY = `(min-width: 768px) and ${MOTION_OK}`;

/** The chapter's trip (0 to 1) and whether scroll-driven motion is on, for pieces that live in a chapter's stage. */
export function useChapterProgress(): State {
  return useChapter();
}

function useChapter(): State {
  const state = use(Ctx);
  if (!state) throw new Error("Chapter pieces must sit inside <ChapterTrack>.");
  return state;
}

type TrackProps = { labelledBy: string; pin: boolean | "room"; className: string; children: ReactNode };

export function ChapterTrack({ labelledBy, pin, className, children }: TrackProps) {
  const ref = useRef<HTMLElement>(null);
  const enabled = useMediaQuery(QUERY);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  return (
    <Ctx value={{ progress: scrollYProgress, enabled }}>
      <section ref={ref} aria-labelledby={labelledBy} data-pin={pin || undefined} className="nk-chapter-track relative">
        <div className={`nk-chapter-stage ${className}`}>{children}</div>
      </section>
    </Ctx>
  );
}

/**
 * One plane. It reaches 12% above the stage so drifting down never shows a
 * top edge; the artwork paints past its box at the bottom (overflow
 * visible), so drifting up never shows one either.
 */
export function ChapterPlane({ depth, move, children }: { depth: number; move?: SceneMove; children: ReactNode }) {
  const { progress, enabled } = useChapter();
  const drift = useTransform(progress, [0, 1], [-depth / 2, depth / 2]);
  const moveY = useTransform(progress, [0, 1], move?.y ?? [0, 0]);
  // The signature and the depth drift add up on y.
  const y = useTransform([drift, moveY], ([a, b]: number[]) => `${a + b}%`);
  const x = useTransform(progress, [0, 1], (move?.x ?? [0, 0]).map((v) => `${v}%`));
  const scale = useTransform(progress, [0, 0.6], move?.scale ?? [1, 1]);
  const opacity = useTransform(progress, [0.05, 0.5], move?.opacity ?? [1, 1]);
  return (
    // No will-change: measured on 2026-11-30, promoting every plane on the
    // page to its own layer doubled the slow frames while scrolling.
    <motion.div
      className="absolute inset-x-0 -top-[12%] bottom-0"
      style={enabled ? { y, x, scale, opacity, transformOrigin: "50% 100%" } : undefined}
    >
      {children}
    </motion.div>
  );
}

/**
 * The chapter's words ride with the scene: they rise into place as the
 * scene arrives and keep drifting with the middle planes as it leaves.
 * Readable at rest: without motion they simply stand where they are.
 */
export function ChapterWords({ className, children }: { className: string; children: ReactNode }) {
  const { progress, enabled } = useChapter();
  const y = useTransform(progress, [0, 0.45, 1], [56, 0, -40]);
  const opacity = useTransform(progress, [0.08, 0.32], [0, 1]);
  return (
    <motion.div className={className} style={enabled ? { y, opacity } : undefined}>
      {children}
    </motion.div>
  );
}
