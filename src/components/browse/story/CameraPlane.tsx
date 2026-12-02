"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion, useTransform } from "motion/react";
import { PHASE } from "./timeline";
import { useStory } from "./StoryTrack";

/**
 * One plane of the street, riding the camera. The camera walks towards the
 * cinema's door: every plane grows from the door (`zoom` = how much it has
 * grown by the end) and rises with it (`lift` = how much of the full rise
 * to follow, so the door ends dead centre). Far planes (the sky) barely
 * move, near ones (the street, the facade) rush past: that difference is
 * the depth.
 *
 * Growth is exponential (zoom ** e), so each step of scroll feels like the
 * same step of walking. Only transform changes; the planes are finished
 * pictures, so the graphics chip does all the work.
 */
// The door's place, from the top of the art box, in the art box's own units
// (cqh/cqw = % of its height/width): the scene is max(100cqh, 56.25cqw) tall,
// rests on the bottom edge, and the door is 23.2% of that height up from its
// foot (door y 691 of 900). Set once per layout, not per frame.
const origin = "50% calc(100cqh - 0.232 * max(100cqh, 56.25cqw))";

export function useCameraProgress() {
  const { progress } = useStory();
  // Starts slowly and gathers pace, like someone speeding up as they near the door.
  return useTransform(progress, [PHASE.push[0], PHASE.push[1]], [0, 1], { ease: (t) => t ** 1.7 });
}

export function CameraPlane({ zoom, lift, className = "", style, children }: { zoom: number; lift: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  const { pinned, rise } = useStory();
  const e = useCameraProgress();
  const scale = useTransform(e, (v) => zoom ** v);
  const y = useTransform([e, rise], ([v, r]: number[]) => -lift * v * r);
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={pinned ? { scale, y, transformOrigin: origin, willChange: "transform", ...style } : style}
    >
      {children}
    </motion.div>
  );
}
