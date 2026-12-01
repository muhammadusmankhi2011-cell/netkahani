"use client";

import { createContext, use, useRef, type ReactNode } from "react";
import { easeIn, motion, useInView, useScroll, useTransform, type MotionValue } from "motion/react";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";

/**
 * Scroll motion for the hero, in three modes (checked live, so a resize or
 * a change to the OS motion setting switches mode without a reload):
 *
 * - "pinned" (1024px and up, motion allowed): the hero is a tall track with
 *   a stage that sticks to the screen (CSS: .nk-hero-track in globals.css).
 *   While you scroll through the track, the scene plays out in place: the
 *   sun sinks behind the rooftops, night falls, windows and the marquee
 *   light up, then the camera pushes in towards the cinema (each plane
 *   grows by its own amount, near planes most, which reads as depth) and
 *   the street sinks into midnight just as the browse area arrives.
 * - "drift" (768 to 1023px, motion allowed): the hero scrolls away normally
 *   and its planes lag or run ahead (classic parallax), no pinning.
 * - "still" (phones, reduced motion): a composed still picture.
 *
 * Progress runs 0 to 1 over the track (pinned) or while the hero leaves
 * (drift). Layers, veil and text fade are separate client pieces so the
 * SVG artwork inside them stays server-rendered.
 */

type Mode = "pinned" | "drift" | "still";
type ParallaxState = { progress: MotionValue<number>; zoom: MotionValue<number>; mode: Mode };
const ParallaxContext = createContext<ParallaxState | null>(null);

function useParallax(): ParallaxState {
  const state = use(ParallaxContext);
  if (!state) throw new Error("Parallax pieces must sit inside <ParallaxSection>.");
  return state;
}

const DRIFT_QUERY = `(min-width: 768px) and ${MOTION_OK}`;
// Keep in step with the .nk-hero-track media query in globals.css.
const PINNED_QUERY = `(min-width: 1024px) and ${MOTION_OK}`;

/** The point the camera pushes towards: the cinema's painted screen. */
export const ZOOM_ORIGIN = "50% 63%";

type SectionProps = { labelledBy: string; className: string; children: ReactNode };

export function ParallaxSection({ labelledBy, className, children }: SectionProps) {
  const ref = useRef<HTMLElement>(null);
  const drift = useMediaQuery(DRIFT_QUERY);
  const pinned = useMediaQuery(PINNED_QUERY);
  const mode: Mode = pinned ? "pinned" : drift ? "drift" : "still";
  // Pinned: 0 when the track's top meets the screen's top, 1 when its end
  // does (the stage is about to let go). Drift: 0 to 1 as the hero leaves.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: pinned ? ["start start", "end end"] : ["start start", "end start"],
  });
  // The push-in starts slowly and gathers pace (ease-in), like a dolly.
  const zoom = useTransform(scrollYProgress, [0.14, 1], [0, 1], { ease: easeIn });
  // Drifting petals and lantern flicker pause while the hero is off screen.
  const inView = useInView(ref);

  return (
    <ParallaxContext value={{ progress: scrollYProgress, zoom, mode }}>
      <section ref={ref} aria-labelledby={labelledBy} data-paused={!inView} className="nk-hero-track relative">
        <div className={`nk-hero-stage ${className}`}>{children}</div>
      </section>
    </ParallaxContext>
  );
}

type LayerProps = {
  /** Drift mode: how far the plane travels, in % of the hero's height, as it scrolls away. */
  shift: number;
  /** Pinned mode: how far the plane sinks (% of its height) by the end of the track. */
  sink?: number;
  /** Pinned mode: how much the plane grows during the push-in (0.5 = to 150%). Near planes grow most. */
  grow?: number;
  children: ReactNode;
};

/** One plane of the scene. All planes scale from the same point, so they stay lined up. */
export function ParallaxLayer({ shift, sink = 0, grow = 0, children }: LayerProps) {
  const { progress, zoom, mode } = useParallax();
  const driftY = useTransform(progress, [0, 1], ["0%", `${shift}%`]);
  const pinnedY = useTransform(progress, [0, 1], ["0%", `${sink}%`]);
  const scale = useTransform(zoom, [0, 1], [1, 1 + grow]);
  const style =
    mode === "pinned"
      ? { y: pinnedY, scale, transformOrigin: ZOOM_ORIGIN }
      : mode === "drift"
        ? { y: driftY }
        : { y: 0 };
  return (
    <motion.div className={`absolute inset-0 ${mode === "still" ? "" : "will-change-transform"}`} style={style}>
      {children}
    </motion.div>
  );
}

/** Dusk turning to night: a midnight veil thickens as you scroll. */
export function ScrollVeil() {
  const { progress, mode } = useParallax();
  const pinned = useTransform(progress, [0.04, 0.45], [0, 0.48]);
  const drift = useTransform(progress, [0.05, 0.6], [0, 0.88]);
  const opacity = mode === "pinned" ? pinned : mode === "drift" ? drift : 0;
  return <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-midnight" style={{ opacity }} />;
}

/**
 * The end of the pinned journey: the street sinks into midnight from below
 * as the camera arrives, so the browse area that follows starts on the
 * same colour and the hand-over has no seam.
 */
export function ScrollArrival() {
  const { progress, mode } = useParallax();
  const opacity = useTransform(progress, [0.62, 1], [0, 1]);
  if (mode !== "pinned") return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(11_16_32/0.5),transparent_30%,transparent_48%,rgb(11_16_32/0.85)_72%,#0b1020_88%)]"
      style={{ opacity }}
    />
  );
}

/**
 * The town's lights switching on as night falls: the opposite of the veil.
 * Its children sit above the veil, so they brighten while the scene darkens.
 * Still scenes (phones, reduced motion) keep the dusk lighting only.
 */
export function ScrollGlow({ children }: { children: ReactNode }) {
  const { progress, mode } = useParallax();
  const pinned = useTransform(progress, [0.08, 0.42], [0, 1]);
  const drift = useTransform(progress, [0.08, 0.5], [0, 1]);
  const opacity = mode === "pinned" ? pinned : mode === "drift" ? drift : 0;
  return (
    <motion.div className="absolute inset-0" style={{ opacity }}>
      {children}
    </motion.div>
  );
}

/**
 * The headline block fades (opacity only, no text parallax) as you scroll
 * on. Pinned, it is also taken out of the Tab order and pointer reach once
 * faded, because the stage (and its invisible buttons) is still on screen.
 */
export function ScrollFade({ className, children }: { className: string; children: ReactNode }) {
  const { progress, mode } = useParallax();
  const pinned = useTransform(progress, [0.02, 0.2], [1, 0]);
  const drift = useTransform(progress, [0, 0.5], [1, 0]);
  const visibility = useTransform(progress, (p) => (mode === "pinned" && p > 0.22 ? "hidden" : "visible"));
  const opacity = mode === "pinned" ? pinned : mode === "drift" ? drift : 1;
  return (
    <motion.div className={className} style={{ opacity, visibility }}>
      {children}
    </motion.div>
  );
}

/** Pieces that only make sense at dusk (the text shade): fade with the headline. */
export function DuskOnly({ children }: { children: ReactNode }) {
  const { progress, mode } = useParallax();
  const opacity = useTransform(progress, [0.05, 0.3], [1, 0]);
  return (
    <motion.div aria-hidden="true" className="absolute inset-0" style={{ opacity: mode === "pinned" ? opacity : 1 }}>
      {children}
    </motion.div>
  );
}
