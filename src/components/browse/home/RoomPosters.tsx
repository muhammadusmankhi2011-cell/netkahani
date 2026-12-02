"use client";

import Link from "next/link";
import { motion, useTransform, type MotionValue } from "motion/react";
import type { Title } from "@/types/title";
import { TitlePoster } from "../TitlePoster";
import { useChapterProgress } from "./ChapterMotion";

/**
 * Screening rooms: the genre's posters are part of its scene, and scroll
 * moves them in a way that belongs to the room. The chapter's trip (0 to
 * 1) is the clock; every number below is a pure function of it, so going
 * back up the page plays it backwards, and nothing re-renders.
 *
 * - billboards (action): posters rush past like roadside boards, right to left.
 * - lamps (drama): posters hang from a string of lamps and sway in the draught.
 * - kites (family): posters rise on strings and tug in the wind.
 * - flicker (thriller, horror): neon-lit posters that stutter on the wet wall.
 * - dawn (adventure): posters stand at different depths and the camera climbs through them.
 *
 * Desktop with motion only (CSS: .nk-room-posters). Elsewhere the chapter's
 * shelf, which follows the scene, shows the same titles.
 */
export type RoomMode = "billboards" | "lamps" | "kites" | "flicker" | "dawn";

type Pose = { x: number; y: number; rotate: number; scale: number; opacity: number };
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
// Chapter trip 0.2 to 0.85 is when the scene holds the screen.
const hold = (p: number) => clamp((p - 0.2) / 0.65);

const POSES: Record<RoomMode, (p: number, i: number, n: number) => Pose> = {
  billboards: (p, i, n) => {
    const t = hold(p) * (1 + 0.12 * (i % 2)); // alternate boards are nearer, so faster
    return { x: i * 24 + 14 - t * (n * 24 + 40), y: 6 + (i % 2) * 7, rotate: -2, scale: 1 + 0.12 * (i % 2), opacity: 1 };
  },
  lamps: (p, i, n) => ({
    x: 6 + (i * 88) / n - hold(p) * 7,
    y: 2 + Math.sin(i * 1.7) * 2,
    rotate: Math.sin(p * 9 + i * 1.3) * 4,
    scale: 1,
    opacity: 1,
  }),
  kites: (p, i, n) => {
    const t = hold(p);
    return { x: 6 + (i * 86) / n + Math.sin(p * 7 + i) * 1.5, y: 46 - t * (40 + (i % 3) * 6), rotate: Math.sin(p * 8 + i * 1.9) * 7, scale: 0.9 + (i % 3) * 0.08, opacity: 1 };
  },
  flicker: (p, i, n) => {
    const spark = Math.max(0, Math.sin(p * 60 + i * 2.3)) ** 10; // rare, sharp dips
    return { x: 7 + (i * 86) / n - hold(p) * 6, y: 8 + (i % 2) * 5, rotate: 0, scale: 1, opacity: 1 - 0.65 * spark };
  },
  dawn: (p, i, n) => {
    const t = hold(p);
    const depth = 0.55 + (0.5 * i) / Math.max(1, n - 1); // later posters are nearer
    const scale = depth + t * (0.5 + 0.5 * depth);
    return { x: (i - (n - 1) / 2) * 15 * (0.7 + scale * 0.5), y: 14 - t * 8, rotate: 0, scale, opacity: clamp(1.6 - Math.abs(scale - 1) * 1.3) * clamp(t * 6 + 0.4) };
  },
};

export function RoomPosters({ mode, titles, label }: { mode: RoomMode; titles: Title[]; label: string }) {
  const { progress, enabled } = useChapterProgress();
  const shown = titles.filter((t) => t.posterPath).slice(0, mode === "billboards" ? 6 : 5);
  if (!enabled || shown.length === 0) return <div className="nk-room-posters" />;
  return (
    <div className="nk-room-posters pointer-events-none absolute inset-x-0 top-[44%] bottom-0 z-10" role="group" aria-label={`${label}: posters in the scene`}>
      {mode === "lamps" && <LampString />}
      {shown.map((title, i) => (
        <RoomPoster key={title.id} title={title} index={i} total={shown.length} mode={mode} progress={progress} />
      ))}
    </div>
  );
}

function RoomPoster({ title, index, total, mode, progress }: { title: Title; index: number; total: number; mode: RoomMode; progress: MotionValue<number> }) {
  const pose = useTransform(progress, (p) => POSES[mode](p, index, total));
  const x = useTransform(pose, (v) => `${v.x}vw`);
  const y = useTransform(pose, (v) => `${v.y}vh`);
  const rotate = useTransform(pose, (v) => v.rotate);
  const scale = useTransform(pose, (v) => v.scale);
  const opacity = useTransform(pose, (v) => v.opacity);
  // Its own layer only while the room is on screen: 25 permanent layers are 25 pictures in graphics memory.
  const willChange = useTransform(progress, (p) => (p > 0.05 && p < 0.95 ? "transform, opacity" : "auto"));
  const hangs = mode === "lamps" || mode === "kites";
  const board = mode === "billboards";
  return (
    <motion.div
      className="pointer-events-auto absolute top-0 left-0 w-[clamp(120px,12.5vw,200px)]"
      style={{ x, y, rotate, scale, opacity, transformOrigin: hangs ? "50% 0%" : "50% 50%", willChange }}
    >
      {mode === "kites" && <span aria-hidden="true" className="absolute top-full left-1/2 h-[46vh] w-px origin-top bg-linear-to-b from-gold-soft/70 to-transparent" />}
      {mode === "lamps" && <span aria-hidden="true" className="absolute -top-[14vh] left-1/2 h-[14vh] w-px bg-gold/50" />}
      <Link
        href={`/title/${title.id}?type=${title.mediaType}`}
        aria-label={`${title.title}, ${title.year ?? "trailer"}: open`}
        className={`group relative block aspect-2/3 overflow-hidden ${board ? "rounded-md border-4 border-[#2a1230] shadow-[0_0_0_2px_rgb(230_180_80/0.6),0_24px_40px_-12px_rgb(0_0_0/0.8)]" : "rounded-xl shadow-[0_0_0_1px_rgb(230_180_80/0.55),0_24px_40px_-14px_rgb(0_0_0/0.85)]"} ${mode === "flicker" ? "shadow-[0_0_28px_2px_rgb(255_90_160/0.45),0_0_0_1px_rgb(120_220_255/0.7)]" : ""}`}
      >
        <TitlePoster title={title} alt="" sizes="200px" />
        <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-midnight/90 to-transparent px-2 pt-8 pb-2 text-xs leading-tight font-medium text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          {title.title}
        </span>
      </Link>
    </motion.div>
  );
}

/** The string the lamps hang from: a slack line across the scene with a warm bulb at every post. */
function LampString() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 20" preserveAspectRatio="none" className="absolute inset-x-0 -top-[14vh] h-[8vh] w-full">
      <path d="M0 4 Q25 14 50 6 T100 5" fill="none" stroke="rgb(230 180 80 / 0.55)" strokeWidth="0.25" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
