"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { useQuality } from "@/components/hooks/useQuality";
import type { Title } from "@/types/title";
import { TitlePoster } from "../TitlePoster";
import { useStory } from "./StoryTrack";

/**
 * What the sides of the screen show while the camera walks to the door: the
 * evening's own street furniture, sliding past outward as you move in.
 *
 * - Left, after the headline has gone: two hand-framed film posters on the
 *   walls you pass (real posters of tonight's picks), nearer one bigger.
 * - Right: ticket stubs that drift out of the dusk: "Now showing" with the
 *   featured film, "Doors open 7 pm", "Trailers only".
 *
 * Six pieces, transform and opacity only, each its own layer only while it
 * moves. Not drawn in the low quality tier. Decoration: aria-hidden.
 */
type Piece = { from: number; to: number; x0: number; x1: number; y: number; scale: [number, number]; rotate: number };

const LEFT: Piece[] = [
  { from: 0.2, to: 0.44, x0: 5, x1: -24, y: 24, scale: [0.7, 1.5], rotate: -3 },
  { from: 0.25, to: 0.44, x0: 20, x1: -10, y: 40, scale: [0.55, 1.2], rotate: 2 },
];
const RIGHT: Piece[] = [
  { from: 0.1, to: 0.34, x0: 78, x1: 112, y: 22, scale: [0.9, 1.35], rotate: 5 },
  { from: 0.15, to: 0.38, x0: 70, x1: 108, y: 40, scale: [0.8, 1.3], rotate: -4 },
  { from: 0.2, to: 0.42, x0: 82, x1: 118, y: 56, scale: [0.8, 1.25], rotate: 3 },
];

export function SidePieces({ posters, featured }: { posters: Title[]; featured: string }) {
  const quality = useQuality();
  const { pinned, progress } = useStory();
  if (!pinned || quality === "low") return null;
  const stubs = [`Now showing: ${featured}`, "Doors open 7 pm", "Trailers only, no full films"];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {LEFT.map((piece, i) =>
        posters[i] ? (
          <Slide key={`p${i}`} piece={piece} progress={progress}>
            <div className="w-[clamp(110px,11vw,190px)] rounded-sm border-[5px] border-[#2a1230] bg-[#2a1230] shadow-[0_0_0_2px_rgb(230_180_80/0.65),0_22px_36px_-12px_rgb(0_0_0/0.85)]">
              <div className="relative aspect-2/3 overflow-hidden">
                <TitlePoster title={posters[i]} alt="" sizes="190px" />
              </div>
            </div>
          </Slide>
        ) : null,
      )}
      {RIGHT.map((piece, i) => (
        <Slide key={`s${i}`} piece={piece} progress={progress}>
          <div className="relative w-[clamp(150px,14vw,230px)] rounded-md bg-[#f3d58a] px-4 py-3 text-center font-display text-sm leading-tight font-semibold tracking-wide text-[#2a1230] uppercase shadow-[0_14px_24px_-10px_rgb(0_0_0/0.7)] [mask-image:radial-gradient(circle_8px_at_0_50%,transparent_98%,black),radial-gradient(circle_8px_at_100%_50%,transparent_98%,black)] [mask-composite:intersect]">
            {stubs[i]}
            <span className="absolute inset-x-3 top-1.5 border-t border-dashed border-[#2a1230]/35" />
          </div>
        </Slide>
      ))}
    </div>
  );
}

function Slide({ piece, progress, children }: { piece: Piece; progress: MotionValue<number>; children: React.ReactNode }) {
  const { from, to } = piece;
  const x = useTransform(progress, [from, to], [`${piece.x0}vw`, `${piece.x1}vw`]);
  const scale = useTransform(progress, [from, to], piece.scale);
  const opacity = useTransform(progress, [from, from + 0.05, to - 0.07, to], [0, 1, 1, 0]);
  const willChange = useTransform(progress, (p) => (p > from - 0.03 && p < to + 0.03 ? "transform, opacity" : "auto"));
  return (
    <motion.div className="absolute left-0" style={{ top: `${piece.y}%`, x, scale, opacity, rotate: piece.rotate, willChange }}>
      {children}
    </motion.div>
  );
}
