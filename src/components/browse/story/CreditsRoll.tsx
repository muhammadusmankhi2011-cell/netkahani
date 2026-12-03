"use client";

import { useRef, type ReactNode } from "react";
import { motion, useTransform } from "motion/react";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";
import { useScrollClock } from "@/components/hooks/useScrollClock";

/**
 * The credits' words rise from the bottom of a held screen to the middle
 * as you scroll through the track (CSS: .nk-credits-track in globals.css
 * holds the stage on desktop with motion). Elsewhere they rest in place.
 */
const QUERY = `(min-width: 1024px) and ${MOTION_OK}`;

export function CreditsRoll({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const on = useMediaQuery(QUERY);
  const progress = useScrollClock(ref, ["start end", "end start"]);
  const y = useTransform(progress, [0.15, 0.85], ["34vh", "-24vh"]);
  return (
    <motion.div ref={ref} className="gutter w-full max-w-3xl" style={on ? { y, willChange: "transform" } : undefined}>
      {children}
    </motion.div>
  );
}
