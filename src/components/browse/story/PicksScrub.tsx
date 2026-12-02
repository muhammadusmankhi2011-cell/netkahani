"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import type { Title } from "@/types/title";
import { PickCard } from "../picks/PickCard";
import { PicksControls } from "../picks/PicksControls";
import { useStory } from "./StoryTrack";
import { cardPosition, progressForCard } from "./timeline";

/**
 * Tonight's picks as a wall of framed posters that scroll turns. The clock
 * gives a position from 0 (first pick) to 4 (last); each card sits on a
 * ring in front of the wall: the one at the middle comes forward and
 * faces you, its neighbours turn away and fall back, the rest fade. The
 * cards pause on each pick, then glide to the next. Going back up the page
 * plays it backwards. Select the centre card to turn it over to its details;
 * select a side card, a line or an arrow to walk to it.
 *
 * Nothing re-renders while you scroll: positions are motion values. React
 * state changes only when a different card becomes the centre one.
 */
const STEP_DEGREES = 36;
const RING = 300; // % of the card's own width
const DEPTH_PX = 520;

export function PicksScrub({ titles }: { titles: Title[] }) {
  const { progress, scrollToProgress } = useStory();
  const total = titles.length;
  const position = useTransform(progress, (p) => cardPosition(p, total));
  const [active, setActive] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const frontRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(position, "change", (value) => {
    const next = Math.round(value);
    // A different card is now in the middle: turn the old one back over.
    if (next !== active) {
      setActive(next);
      setFlipped(false);
    }
  });

  const walkTo = (index: number) => scrollToProgress(progressForCard(Math.min(total - 1, Math.max(0, index)), total));
  const flip = (next: boolean) => {
    setFlipped(next);
    // The visible face takes focus, so keyboard users follow the turn.
    requestAnimationFrame(() => (next ? backRef : frontRef).current?.focus({ preventScroll: true }));
  };

  if (total === 0) return null;
  return (
    <div role="region" aria-roledescription="carousel" aria-label="Tonight’s picks" className="absolute inset-0">
      <div className="absolute top-[24%] left-1/2 aspect-2/3 w-(--card-w) -translate-x-1/2 perspective-[1400px]">
        {titles.map((title, index) => (
          <ScrubCard key={title.id} position={position} index={index}>
            <div role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${total}: ${title.title}`} aria-hidden={index !== active} className="size-full">
              <PickCard
                title={title}
                index={index}
                total={total}
                flipped={index === active && flipped}
                interactive={index === active}
                onFront={index === active ? () => flip(true) : () => walkTo(index)}
                onUnflip={() => flip(false)}
                frontRef={index === active ? frontRef : undefined}
                backRef={index === active ? backRef : undefined}
              />
            </div>
          </ScrubCard>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-[3%]">
        <PicksControls titles={titles} active={active} onPrevious={() => walkTo(active - 1)} onNext={() => walkTo(active + 1)} onSelect={walkTo} />
      </div>
      <p className="sr-only" aria-live="polite">{`Pick ${active + 1} of ${total}: ${titles[active]?.title ?? ""}${flipped ? ", details shown" : ""}`}</p>
    </div>
  );
}

/** One card on the ring: where it sits for its distance from the centre. */
function ScrubCard({ position, index, children }: { position: MotionValue<number>; index: number; children: React.ReactNode }) {
  const angle = (v: number) => Math.max(-70, Math.min(70, (index - v) * STEP_DEGREES)) * (Math.PI / 180);
  const x = useTransform(position, (v) => `${Math.sin(angle(v)) * RING}%`);
  const z = useTransform(position, (v) => (Math.cos(angle(v)) - 1) * DEPTH_PX);
  const rotateY = useTransform(position, (v) => -angle(v) * (180 / Math.PI) * 0.85);
  const scale = useTransform(position, (v) => 1 / (1 + 0.1 * Math.abs(index - v)));
  const opacity = useTransform(position, (v) => Math.max(0, Math.min(1, 2.4 - Math.abs(index - v))));
  const dim = useTransform(position, (v) => Math.min(0.7, Math.abs(index - v) * 0.5));
  const near = useTransform(position, (v) => (Math.abs(index - v) > 1.6 ? "none" : "auto"));
  return (
    <motion.div className="absolute inset-0" style={{ x, z, rotateY, scale, opacity, pointerEvents: near, zIndex: 10 - index, willChange: "transform, opacity" }}>
      {children}
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl bg-midnight" style={{ opacity: dim, willChange: "opacity" }} />
    </motion.div>
  );
}
