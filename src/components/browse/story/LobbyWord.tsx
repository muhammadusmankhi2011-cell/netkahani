"use client";

import { motion, useTransform } from "motion/react";
import { PHASE } from "./timeline";
import { useStory } from "./StoryTrack";

/** Giant outlined type behind the cards. It drifts at its own speed, so it reads as a wall painting far behind them. */
export function LobbyWord({ children }: { children: string }) {
  const { progress, pinned } = useStory();
  const x = useTransform(progress, [PHASE.word[0], PHASE.word[1]], ["9vw", "-9vw"]);
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-[8%] flex justify-center"
      style={pinned ? { x, willChange: "transform" } : undefined}
    >
      <span className="font-display text-[clamp(7rem,20.5vw,26rem)] leading-none font-bold tracking-tight whitespace-nowrap text-transparent uppercase opacity-90 [-webkit-text-stroke:2px_rgb(230_180_80/0.4)]">
        {children}
      </span>
    </motion.div>
  );
}
