"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";
import type { Title } from "@/types/title";
import { PickCard } from "./PickCard";
import { PicksControls } from "./PicksControls";

// Where a slide sits for each distance from the active card. x is in % of
// the card's own width, so the layout scales with the card. Cards two or
// more away are invisible, so wrapping round the ends never shows a jump.
const PLACES = {
  0: { x: 0, scale: 1, opacity: 1, dim: 0 },
  1: { x: 92, scale: 0.74, opacity: 1, dim: 0.55 },
  2: { x: 150, scale: 0.6, opacity: 0, dim: 0.8 },
} as const;
const EASE = [0.22, 1, 0.36, 1] as const;

/** Signed distance from the active slide, wrapping round (e.g. -2..2 for 5). */
function offset(index: number, active: number, total: number) {
  const half = Math.floor(total / 2);
  return ((index - active + total + half) % total) - half;
}

/**
 * "Tonight's picks": a staged carousel. The centre card is large and framed;
 * its neighbours are smaller and dimmed. Select the centre card to flip it
 * to its details. Arrow keys, the buttons, the lines, a swipe or a click on
 * a side card all move it. No autoplay.
 */
export function TonightsPicks({ titles }: { titles: Title[] }) {
  const [active, setActive] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const frontRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const flipMoved = useRef(false);
  // Set when the keyboard moved the carousel while focus was on the card,
  // so focus can follow to the new centre card (the old one becomes hidden).
  const focusFollows = useRef(false);
  const total = titles.length;
  // Live: switching reduced motion on mid-visit makes moves instant. Set as
  // an explicit zero duration (MotionConfig's reducedMotion still eased these).
  const motionOk = useMediaQuery(MOTION_OK, true);
  const move = { duration: motionOk ? 0.6 : 0, ease: EASE };

  const go = (index: number) => {
    // Moving on un-flips the card without pulling focus off the control used.
    flipMoved.current = false;
    setFlipped(false);
    setActive(((index % total) + total) % total);
  };

  // After a flip the visible face gets focus, so keyboard users follow it.
  useEffect(() => {
    if (!flipMoved.current) return;
    (flipped ? backRef : frontRef).current?.focus({ preventScroll: true });
  }, [flipped]);
  const flip = (next: boolean) => {
    flipMoved.current = true;
    setFlipped(next);
  };

  useEffect(() => {
    if (!focusFollows.current) return;
    focusFollows.current = false;
    frontRef.current?.focus({ preventScroll: true });
  }, [active]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const onCard = event.target instanceof Element && event.target.closest('[aria-roledescription="slide"]') !== null;
    if (onCard && (event.key === "ArrowLeft" || event.key === "ArrowRight")) focusFollows.current = true;
    if (event.key === "ArrowLeft") go(active - 1);
    else if (event.key === "ArrowRight") go(active + 1);
    else if (event.key === "Escape" && flipped) flip(false);
    else return;
    event.preventDefault();
  };

  if (total === 0) return null;
  const current = titles[active];

  return (
    <>
      <div onKeyDown={onKeyDown} role="region" aria-roledescription="carousel" aria-label="Tonight’s picks">
        <div className="relative py-6">
          {/* The stage: a recessed band behind the cards, lit like a
              theatre: a warm spotlight from above on the centre card, a
              maroon glow behind it, and a darker floor at the bottom. */}
          <div
            aria-hidden="true"
            className="absolute inset-x-(--gutter) top-1/2 h-[62%] -translate-y-1/2 overflow-hidden rounded-2xl border-y border-ink/5 bg-[#070a16]/80 shadow-[inset_0_2px_40px_rgb(0_0_0/0.7)]"
          >
            <div className="nk-jali-texture absolute inset-0 opacity-[0.04]" />
            <div className="absolute inset-0 bg-[radial-gradient(44%_80%_at_50%_55%,rgb(122_22_48/0.5),transparent)]" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-b from-transparent to-black/45" />
          </div>
          {/* Spotlight cone falling on the centre card from above the stage. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 h-full w-[min(90vw,720px)] -translate-x-1/2 bg-[radial-gradient(50%_70%_at_50%_0%,rgb(247_191_122/0.16),transparent_75%)] [mask-image:linear-gradient(to_bottom,transparent,black_35%)]"
          />
          {/* Floor shadow under the centre card. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-1/2 h-8 w-[min(56vw,300px)] -translate-x-1/2 rounded-[50%] bg-black/60 blur-xl"
          />
        <motion.div
          // Swipe on touch screens; vertical scrolling still works (pan-y).
          onPanEnd={(_, info) => {
            if (Math.abs(info.offset.x) > 48) go(active + (info.offset.x < 0 ? 1 : -1));
          }}
          className="relative mx-auto aspect-2/3 w-[64vw] max-w-[320px] touch-pan-y sm:w-[38vw] md:w-[30vw] lg:w-[clamp(240px,21vw,320px)]"
        >
          {titles.map((title, index) => {
            const d = offset(index, active, total);
            const place = PLACES[Math.min(Math.abs(d), 2) as 0 | 1 | 2];
            const isActive = d === 0;
            return (
              <motion.div
                key={title.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${total}: ${title.title}`}
                aria-hidden={!isActive}
                className={`absolute inset-0 perspective-[1400px] ${Math.abs(d) > 1 ? "pointer-events-none" : ""}`}
                style={{ zIndex: 10 - Math.abs(d) }}
                initial={false}
                animate={{ x: `${Math.sign(d) * place.x}%`, scale: place.scale, opacity: place.opacity }}
                transition={move}
              >
                {/* Every slide shows the same framed front, so nothing swaps
                    when a card reaches the centre. Side cards are a mouse
                    shortcut only: hidden from assistive tech and the Tab
                    order (Previous/Next do the same job). */}
                <PickCard
                  title={title}
                  index={index}
                  total={total}
                  flipped={isActive && flipped}
                  interactive={isActive}
                  onFront={isActive ? () => flip(true) : () => go(index)}
                  onUnflip={() => flip(false)}
                  frontRef={isActive ? frontRef : undefined}
                  backRef={isActive ? backRef : undefined}
                />
                {/* Dimming veil for side cards (opacity only). */}
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-midnight"
                  initial={false}
                  animate={{ opacity: place.dim }}
                  transition={move}
                />
              </motion.div>
            );
          })}
        </motion.div>
        </div>

        <PicksControls titles={titles} active={active} onPrevious={() => go(active - 1)} onNext={() => go(active + 1)} onSelect={go} />
        <p className="sr-only" aria-live="polite">
          {`Pick ${active + 1} of ${total}: ${current.title}${flipped ? ", details shown" : ""}`}
        </p>
      </div>
    </>
  );
}
