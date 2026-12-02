"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";

/**
 * A strip of film down the right edge that fills with gold as you walk
 * through the evening, from the street to the credits. It is a picture of
 * progress, not a control (aria-hidden). Wide screens only: on a phone the
 * edge belongs to the content. The fill is a scaleY, so only transform moves.
 */
export function ProgressStrip() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });
  const motionOk = useMediaQuery(MOTION_OK, true);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed top-1/2 right-3 z-40 hidden h-[38vh] w-3.5 -translate-y-1/2 overflow-hidden rounded-[3px] bg-[#120a1c]/80 ring-1 ring-ink/15 xl:block">
      {/* Sprocket holes down both edges. */}
      <div className="absolute inset-y-0 left-[1.5px] w-[3px] bg-[repeating-linear-gradient(to_bottom,transparent_0_5px,rgb(244_239_230/0.28)_5px_9px)]" />
      <div className="absolute inset-y-0 right-[1.5px] w-[3px] bg-[repeating-linear-gradient(to_bottom,transparent_0_5px,rgb(244_239_230/0.28)_5px_9px)]" />
      <motion.div className="absolute inset-x-[5px] inset-y-0 origin-top bg-gold/80" style={{ scaleY: motionOk ? smooth : scrollYProgress }} />
    </div>
  );
}
