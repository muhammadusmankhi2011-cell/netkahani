"use client";

import { createContext, use, useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";

/**
 * Scroll depth for a scene band in the middle of the page. The section
 * measures its own trip through the viewport (0 = just entering at the
 * bottom, 1 = just leaving at the top); each plane turns that into a small
 * vertical drift sized by its depth. Same rules as the hero: tablet and up,
 * motion allowed (both checked live), otherwise the scene stands still.
 */
type State = { progress: MotionValue<number>; enabled: boolean };
const Ctx = createContext<State | null>(null);
const QUERY = `(min-width: 768px) and ${MOTION_OK}`;

export function SceneSection({ labelledBy, className, children }: { labelledBy: string; className: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const enabled = useMediaQuery(QUERY);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  return (
    <Ctx value={{ progress: scrollYProgress, enabled }}>
      <section ref={ref} aria-labelledby={labelledBy} className={className}>
        {children}
      </section>
    </Ctx>
  );
}

/**
 * One plane. It reaches 12% above the band so drifting down never shows a
 * top edge; at the bottom the artwork itself paints past its box (overflow
 * visible), so drifting up never shows one either. Keeping the box's bottom
 * on the band's bottom keeps the road and the seats in view.
 * depth 20 = drifts from -10% to +10% of its height.
 */
export function ScenePlane({ depth, children }: { depth: number; children: ReactNode }) {
  const state = use(Ctx);
  if (!state) throw new Error("ScenePlane must sit inside <SceneSection>.");
  const y = useTransform(state.progress, [0, 1], [`${-depth / 2}%`, `${depth / 2}%`]);
  return (
    // No will-change here: measured on 2026-11-30, promoting all 22 planes to
    // their own layers doubled the slow frames while scrolling; without it the
    // page matched the old home page. The browser still composites the moves.
    <motion.div className="absolute inset-x-0 -top-[12%] bottom-0" style={{ y: state.enabled ? y : 0 }}>
      {children}
    </motion.div>
  );
}
