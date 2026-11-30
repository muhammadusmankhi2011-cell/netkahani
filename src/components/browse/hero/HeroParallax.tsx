"use client";

import { createContext, use, useRef, type ReactNode } from "react";
import { motion, useInView, useScroll, useTransform, type MotionValue } from "motion/react";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";

/**
 * Scroll depth for the hero. The section measures how far it has scrolled
 * out of view (0 = top of page, 1 = hero fully gone) and shares that with
 * every layer. Layers, veil and text fade are separate client pieces so the
 * SVG artwork inside them stays server-rendered.
 *
 * Phones and reduced motion get a still scene: `enabled` is false there, so
 * nothing moves and nothing fades.
 */

type ParallaxState = { progress: MotionValue<number>; enabled: boolean };
const ParallaxContext = createContext<ParallaxState | null>(null);

function useParallax(): ParallaxState {
  const state = use(ParallaxContext);
  if (!state) throw new Error("Parallax pieces must sit inside <ParallaxSection>.");
  return state;
}

// Parallax only from tablet width up, and only while the user's system
// allows motion. Both checks react live (see useMediaQuery).
const PARALLAX_QUERY = `(min-width: 768px) and ${MOTION_OK}`;

type SectionProps = { labelledBy: string; className: string; children: ReactNode };

export function ParallaxSection({ labelledBy, className, children }: SectionProps) {
  const ref = useRef<HTMLElement>(null);
  const enabled = useMediaQuery(PARALLAX_QUERY);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // Drifting petals and lantern flicker pause while the hero is off screen.
  const inView = useInView(ref);

  return (
    <ParallaxContext value={{ progress: scrollYProgress, enabled }}>
      <section ref={ref} aria-labelledby={labelledBy} data-paused={!inView} className={className}>
        {children}
      </section>
    </ParallaxContext>
  );
}

/**
 * One plane of the scene. `shift` is how far it travels, in % of the hero's
 * height, by the time the hero has scrolled away. Positive lags behind the
 * page (far away), negative runs ahead of it (close to the viewer).
 */
export function ParallaxLayer({ shift, children }: { shift: number; children: ReactNode }) {
  const { progress, enabled } = useParallax();
  const y = useTransform(progress, [0, 1], ["0%", `${shift}%`]);
  return (
    <motion.div
      className={`absolute inset-0 ${enabled ? "will-change-transform" : ""}`}
      style={{ y: enabled ? y : 0 }}
    >
      {children}
    </motion.div>
  );
}

/** Dusk turning to night: a midnight veil thickens as the hero scrolls away. */
export function ScrollVeil() {
  const { progress, enabled } = useParallax();
  const opacity = useTransform(progress, [0.05, 0.6], [0, 0.88]);
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-midnight"
      style={{ opacity: enabled ? opacity : 0 }}
    />
  );
}

/**
 * The town's lights switching on as night falls: the opposite of the veil.
 * Its children sit above the veil, so they brighten while the scene darkens.
 * Still scenes (phones, reduced motion) keep the dusk lighting only.
 */
export function ScrollGlow({ children }: { children: ReactNode }) {
  const { progress, enabled } = useParallax();
  const opacity = useTransform(progress, [0.08, 0.5], [0, 1]);
  return (
    <motion.div className="absolute inset-0" style={{ opacity: enabled ? opacity : 0 }}>
      {children}
    </motion.div>
  );
}

/** The headline block fades (opacity only, no text parallax) as you scroll on. */
export function ScrollFade({ className, children }: { className: string; children: ReactNode }) {
  const { progress, enabled } = useParallax();
  const opacity = useTransform(progress, [0, 0.5], [1, 0]);
  return (
    <motion.div className={className} style={{ opacity: enabled ? opacity : 1 }}>
      {children}
    </motion.div>
  );
}
