"use client";

import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { MARQUEE_BULBS } from "../hero/townData";
import { useCameraProgress } from "./CameraPlane";
import { useStory } from "./StoryTrack";
import { PHASE, type Range } from "./timeline";

/**
 * The small scroll-driven pieces of the street and the doorway. Each one
 * reads the story clock and writes only opacity or transform. In the still
 * modes (phones, reduced motion) `pinned` is false and they show the
 * resting picture: the veil is clear, the lit town is off, the lobby and
 * the flood are not there.
 */

/**
 * `will-change` only while a piece is actually moving. Every will-change
 * element is its own layer the browser must track on every frame, so a
 * piece that has finished (or not begun) goes back to being plain paint.
 */
function useMoving(range: Range, property: string) {
  const { progress, pinned } = useStory();
  return useTransform(progress, (p) => (pinned && p > range[0] - 0.03 && p < range[1] + 0.03 ? property : "auto"));
}

/** Opacity (and nothing else) from the clock: `to` is [value at range start, value at range end]. */
function useRamp(range: Range, to: readonly [number, number], on = true) {
  const { progress, pinned } = useStory();
  const value = useTransform(progress, [range[0], range[1]], [to[0], to[1]]);
  return pinned && on ? value : undefined;
}

/**
 * The street stops existing (display: none, so even its looping animations
 * stop) once the lobby has covered it. A switch, not a fade: fading a whole stack of big planes would make
 * the browser merge them into one surface on every frame.
 */
export function StreetGone({ children }: { children: ReactNode }) {
  const { progress, pinned } = useStory();
  const display = useTransform(progress, (p) => (pinned && p > PHASE.streetOut[1] + 0.07 ? "none" : "block"));
  return <motion.div aria-hidden="true" className="absolute inset-0" style={{ display }}>{children}</motion.div>;
}

/** Dusk deepens into night: a midnight veil over the scene (below the lit windows). */
export function NightVeil() {
  const opacity = useRamp(PHASE.night, [0, 0.5]);
  const willChange = useMoving(PHASE.night, "opacity");
  const { progress } = useStory();
  // Not drawn at all before night begins (a full-screen layer at zero opacity still costs graphics memory).
  const display = useTransform(progress, (p) => (p < PHASE.night[0] ? "none" : "block"));
  return <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-midnight" style={{ opacity: opacity ?? 0, willChange, display }} />;
}

/** The town's lights come up as the veil comes down: children sit above the veil. */
export function NightFade({ children, range = PHASE.night }: { children: ReactNode; range?: Range }) {
  const { pinned } = useStory();
  const opacity = useRamp(range, [0, 1]);
  const willChange = useMoving(range, "opacity");
  const { progress } = useStory();
  const display = useTransform(progress, (p) => (p < range[0] ? "none" : "block"));
  if (!pinned) return null;
  // will-change: its own layer, so fading it never repaints the plane it sits in.
  return <motion.div className="absolute inset-0" style={{ opacity: opacity ?? 0, willChange, display }}>{children}</motion.div>;
}

/** Fades a plane in or out by how far the camera has walked (e, 0 to 1), to cross one picture into a sharper one. */
export function CameraFade({ from, to, out = false, children }: { from: number; to: number; out?: boolean; children: ReactNode }) {
  const e = useCameraProgress();
  const { pinned } = useStory();
  const opacity = useTransform(e, [from, to], out ? [1, 0] : [0, 1]);
  const willChange = useTransform(e, (v) => (pinned && v > from - 0.04 && v < to + 0.04 ? "opacity" : "auto"));
  // The sharper pictures are not drawn until the camera is close enough to need them.
  const display = useTransform(e, (v) => (pinned && !out && v < from - 0.04 ? "none" : "block"));
  // Still modes never need the sharper (or lit) pictures, so they are not loaded at all.
  if (!pinned && !out) return null;
  return <motion.div className="absolute inset-0" style={{ opacity: pinned ? opacity : 1, willChange, display }}>{children}</motion.div>;
}

/** The marquee's bulbs switching on one pair at a time, left to right. */
export function MarqueeBulbs() {
  const { progress, pinned } = useStory();
  const groups = Math.ceil(MARQUEE_BULBS.length / 2);
  return (
    <div aria-hidden="true" className="absolute inset-0">
      {Array.from({ length: groups }, (_, g) => (
        <BulbPair key={g} progress={progress} pinned={pinned} index={g} groups={groups} />
      ))}
    </div>
  );
}

function BulbPair({ progress, pinned, index, groups }: { progress: MotionValue<number>; pinned: boolean; index: number; groups: number }) {
  const [a, b] = PHASE.bulbs;
  const start = a + ((b - a) * 0.8 * index) / groups;
  const opacity = useTransform(progress, [start, start + (b - a) * 0.2], [0, 1]);
  const xs = MARQUEE_BULBS.slice(index * 2, index * 2 + 2);
  return (
    <motion.div className="absolute inset-0" style={{ opacity: pinned ? opacity : 0 }}>
      {xs.flatMap((x) =>
        [611.5, 640.5].map((y) => (
          // A bulb: a bright filament dot, a crisp warm glass ring, a thin dark brass rim, and a short
          // spill on the wall below it (a hard-edged wedge, not a blur).
          <span
            key={`${x}-${y}`}
            className="absolute aspect-square w-[0.8%] -translate-1/2 rounded-full bg-[radial-gradient(circle,#fffdf2_0_26%,#ffd88a_30%_62%,#8a5a1c_66%_100%)]"
            style={{ left: `${(x / 1600) * 100}%`, top: `${(y / 900) * 100}%` }}
          >
            <span aria-hidden="true" className="absolute top-full left-1/2 mt-[10%] h-[210%] w-[170%] -translate-x-1/2 bg-linear-to-b from-[#ffd88a]/35 to-transparent [clip-path:polygon(30%_0,70%_0,100%_100%,0_100%)]" />
          </span>
        )),
      )}
    </motion.div>
  );
}

/**
 * The open door's light: a warm glow, centred on the screen (the camera has
 * put the door there), that fills everything, holds while the lobby
 * arrives underneath it, then clears.
 */
export function DoorFlood() {
  const { progress, pinned } = useStory();
  const [f0, f1] = PHASE.flood;
  const [, l1] = PHASE.lobbyIn;
  // Full by the end of the flood, held while the lobby arrives under it, then gone.
  const opacity = useTransform(progress, [f0, f1, f1 + 0.025, l1], [0, 1, 1, 0]);
  const willChange = useMoving([f0, l1], "opacity");
  if (!pinned) return null;
  // Opacity only: a gradient that has to grow would be repainted every frame.
  // The growth is already on screen: the camera is closing on the lit doorway.
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(ellipse_120%_120%_at_50%_50%,#fff6d8_0%,#ffdf9c_30%,#f2a95a_66%,#d98e4e_100%)]"
      style={{ opacity, willChange }}
    />
  );
}

/** A soft band of light crossing the screen as you step through, so the join is never seen. */
export function LightSweep() {
  const { progress, pinned } = useStory();
  const [s0, s1] = PHASE.sweep;
  const x = useTransform(progress, [s0, s1], ["-110%", "210%"]);
  const opacity = useTransform(progress, [s0, (s0 + s1) / 2, s1], [0, 1, 0]);
  const willChange = useMoving(PHASE.sweep, "transform, opacity");
  if (!pinned) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 z-40 w-[55%] -skew-x-12 bg-[linear-gradient(90deg,transparent,rgb(255_236_190/0.5)_45%,rgb(255_246_220/0.7)_50%,rgb(255_236_190/0.5)_55%,transparent)]"
      style={{ x, opacity, willChange }}
    />
  );
}

/** The lobby arrives out of the light: it grows into place from slightly too close. */
export function LobbyReveal({ children }: { children: ReactNode }) {
  const { progress, pinned } = useStory();
  const [l0, l1] = PHASE.lobbyIn;
  const opacity = useTransform(progress, [l0, l1], [0, 1]);
  const scale = useTransform(progress, [l0, l1 + 0.06], [1.35, 1]);
  // Not drawn at all until the door's light is about to cover the street:
  // a lobby that is merely invisible still costs a frame budget (its
  // lanterns keep swaying, its cards keep their own layers).
  const display = useTransform(progress, (p) => (p < PHASE.flood[0] - 0.13 ? "none" : "block"));
  // Drawn early but not yet seen: "hidden" also takes it out of the click and Tab order, so it cannot
  // swallow clicks meant for the tour's genre signs underneath, or hold focus nobody can see.
  const visibility = useTransform(progress, (p) => (p < l0 ? "hidden" : "visible"));
  const willChange = useMoving([l0, l1 + 0.06], "transform, opacity");
  // Only the pinned story has a lobby. Phones and reduced motion must not even have it in the page:
  // the inline display above would beat the CSS that hides it, and lay it over the hero's buttons.
  if (!pinned) return null;
  return (
    <motion.div className="nk-story-lobby absolute inset-0 z-20" style={{ opacity, scale, display, visibility, transformOrigin: "50% 62%", willChange }}>
      {children}
    </motion.div>
  );
}

/** The headline block (Urdu word, line, buttons) fades early and leaves the tab order once gone. */
export function TextFade({ className, children }: { className: string; children: ReactNode }) {
  const { progress, pinned } = useStory();
  const opacity = useTransform(progress, [0.02, 0.17], [1, 0]);
  const visibility = useTransform(progress, (p) => (pinned && p > 0.18 ? "hidden" : "visible"));
  const willChange = useMoving([0.02, 0.17], "opacity");
  return <motion.div className={className} style={pinned ? { opacity, visibility, willChange } : undefined}>{children}</motion.div>;
}

/** The headline, word by word: the first half leaves to the left, the rest to the right. */
export function SplitHeadline({ id, text, className }: { id: string; text: string; className: string }) {
  const words = text.split(" ");
  return (
    <h1 id={id} className={className}>
      {words.map((word, i) => (
        <SplitWord key={`${word}-${i}`} index={i} total={words.length}>{word}</SplitWord>
      ))}
    </h1>
  );
}

function SplitWord({ index, total, children }: { index: number; total: number; children: ReactNode }) {
  const { progress, pinned } = useStory();
  const [a, b] = PHASE.headline;
  const left = index < total / 2;
  const start = a + index * 0.006;
  // The words fan outward from the middle, so they never cross: on the left
  // the first word travels furthest, on the right the last one does.
  const half = Math.floor(total / 2);
  const distance = left ? 20 + (half - index) * 9 : 18 + (index - half) * 9;
  const x = useTransform(progress, [start, b + index * 0.006], ["0vw", `${(left ? -1 : 1) * distance}vw`]);
  const y = useTransform(progress, [start, b + index * 0.006], ["0vh", `${-6 - index * 1.5}vh`]);
  const opacity = useTransform(progress, [start, b + index * 0.006 - 0.02], [1, 0]);
  const willChange = useMoving([a, b + 0.04], "transform, opacity");
  return (
    <>
      <motion.span className="inline-block" style={pinned ? { x, y, opacity, willChange } : undefined}>{children}</motion.span>
      {index < total - 1 && " "}
    </>
  );
}

/** Pieces that only belong to dusk (the shade behind the headline) fade with the headline. */
export function DuskOnly({ children }: { children: ReactNode }) {
  const opacity = useRamp([0.05, 0.3], [1, 0]);
  const willChange = useMoving([0.05, 0.3], "opacity");
  return <motion.div aria-hidden="true" className="absolute inset-0" style={{ opacity, willChange }}>{children}</motion.div>;
}

/**
 * A quiet "scroll to walk in" cue at the foot of the street. It is the only
 * hint that the page is a journey, so it goes the moment you start.
 * Desktop with motion only (that is the only place scrolling does anything here).
 */
export function ScrollCue() {
  const { progress, pinned } = useStory();
  const opacity = useTransform(progress, [0, 0.04], [1, 0]);
  // display: none, not just faded: an invisible loop still runs and keeps the browser busy.
  const display = useTransform(progress, (p) => (p > 0.045 ? "none" : "flex"));
  if (!pinned) return null;
  return (
    <motion.div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex flex-col items-center gap-2 text-xs font-medium tracking-[0.25em] text-ink/80 uppercase" style={{ opacity, display }}>
      <span>Scroll to walk in</span>
      <span className="nk-loop block h-8 w-px origin-top animate-[nk-cue_2.4s_var(--ease-in-out-soft)_infinite] bg-gold-soft" />
    </motion.div>
  );
}
