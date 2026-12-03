"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useTransform } from "motion/react";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";
import { useScrollClock } from "@/components/hooks/useScrollClock";

/**
 * The booth's light, widening and brightening as the booth scrolls into the
 * middle of the screen (opacity and transform only). Desktop; on phones the
 * beam is dropped (the screen sits under the text there).
 */
export function BoothBeam() {
  const ref = useRef<HTMLDivElement>(null);
  const motionOk = useMediaQuery(MOTION_OK, true);
  const progress = useScrollClock(ref, ["start end", "center center"]);
  const opacity = useTransform(progress, [0, 1], [0.15, 1]);
  const scaleX = useTransform(progress, [0, 1], [0.6, 1]);
  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-[96%] hidden h-[135%] w-[78%] -translate-y-1/2 origin-right bg-linear-to-l from-[#ffe9b0]/45 via-[#f7bf7a]/18 to-transparent [clip-path:polygon(100%_36%,0_0,0_100%,100%_64%)] lg:block"
      style={motionOk ? { opacity, scaleX } : { opacity: 0.85 }}
    />
  );
}

/** "Opens in 12 days": the number counts up from zero when the booth comes into view. */
export function DaysCounter({ date }: { date: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const seen = useInView(ref, { once: true, margin: "-20% 0px" });
  const motionOk = useMediaQuery(MOTION_OK, true);
  // Today's date only exists in the browser (it would differ from the build's), so it is read after mount.
  const [days, setDays] = useState<number | null>(null);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const [y, m, d] = date.split("-").map(Number);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is browser-only
    setDays(Math.max(0, Math.round((Date.UTC(y, m - 1, d) - today) / 86_400_000)));
  }, [date]);

  useEffect(() => {
    if (days === null || !seen || !motionOk) return;
    const controls = animate(0, days, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setShown(Math.round(v)) });
    return () => controls.stop();
  }, [days, seen, motionOk]);

  // Without motion the real number is simply there.
  const value = motionOk ? shown : days;
  return (
    <p ref={ref} className="mt-5 flex items-baseline gap-3">
      <span aria-hidden="true" className="font-display text-7xl leading-none font-semibold text-gold tabular-nums">{days === null || value === null ? "–" : value}</span>
      <span className="text-lg text-ink/85">{days === null ? "days to go" : days === 1 ? "day to go" : days === 0 ? "opens today" : "days to go"}</span>
      <span className="sr-only">{days === null ? "" : `Opens in ${days} days`}</span>
    </p>
  );
}
