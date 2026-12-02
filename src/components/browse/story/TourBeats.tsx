"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useMotionValueEvent, useTransform, type MotionStyle } from "motion/react";
import { useQuality } from "@/components/hooks/useQuality";
import type { Title } from "@/types/title";
import type { Trailer } from "@/types/tmdb";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { TitlePoster } from "../TitlePoster";
import { GENRE_SIGNS } from "./genreSigns";
import { useStory } from "./StoryTrack";
import { TonightDate } from "./TonightDate";
import { TOUR, type Range } from "./timeline";

/**
 * The guided tour on the way to the cinema's door. Scroll is the clock
 * (scrub it forward or back and it follows): a big line of type and one
 * thing to look at at a time, in this order:
 *
 *   Tonight, doors open at seven, today's date  ->  a count of the
 *   trailers waiting ticks up  ->  tonight's number one film framed on the
 *   wall  ->  small notes about the street as it passes  ->  genre signs on
 *   the walls that you can click to jump to that genre's room.
 *
 * (The giant line sliding behind the cinema is BehindWord, inside the art.)
 *
 * Cost: every piece writes only transform and opacity from the one story
 * clock, is `display: none` outside its own window (so it is not a layer and
 * cannot be tabbed to), and nothing here re-renders while you scroll: the
 * counter writes its number straight into the page's text node.
 * Desktop with motion only; phones and reduced motion get TourStill instead.
 */

type Props = { featured: Title; trailer: Trailer | null; total: number };

/** The opacity window of a beat: in over the first slice, held, out over the last slice. */
function useBeat(range: Range, edge = 0.03, shown = "block") {
  const { progress } = useStory();
  const [a, b] = range;
  const w = Math.min(edge, (b - a) / 3);
  const opacity = useTransform(progress, [a, a + w, b - w, b], [0, 1, 1, 0]);
  const display = useTransform(progress, (p) => (p > a - 0.004 && p < b + 0.004 ? shown : "none"));
  return { opacity, display };
}

/** One beat: fades through its window while drifting from `from` to `to` (vw, vh). */
function Beat({ range, from, to, className, style, children }: { range: Range; from: readonly [number, number]; to: readonly [number, number]; className: string; style?: MotionStyle; children: ReactNode }) {
  const { progress } = useStory();
  const { opacity, display } = useBeat(range);
  const x = useTransform(progress, [range[0], range[1]], [`${from[0]}vw`, `${to[0]}vw`]);
  const y = useTransform(progress, [range[0], range[1]], [`${from[1]}vh`, `${to[1]}vh`]);
  return (
    <motion.div className={`pointer-events-none absolute ${className}`} style={{ x, y, opacity, display, willChange: "transform, opacity", ...style }}>
      {children}
    </motion.div>
  );
}

export function TourBeats({ featured, trailer, total }: Props) {
  const { pinned } = useStory();
  const quality = useQuality();
  if (!pinned) return null;
  const decorated = quality === "high";
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {/* 1. Tonight. */}
      <Beat range={TOUR.tonight} from={[0, 3]} to={[0, -4]} className="inset-x-0 top-[15%] text-center">
        <p aria-hidden="true" className="font-display text-[clamp(3.5rem,10vw,10rem)] leading-none font-semibold tracking-[-0.03em] text-ink [text-shadow:0_6px_50px_rgb(11_16_32/0.85)]">
          Tonight.
        </p>
        <p className="mt-4 inline-block rounded-full bg-midnight/70 px-5 py-2 text-sm font-semibold tracking-[0.28em] text-gold-soft uppercase">
          Doors open at seven<TonightDate />
        </p>
      </Beat>

      {/* 2. The count of trailers waiting. */}
      <Beat range={TOUR.counter} from={[5, 0]} to={[-1, -3]} className="top-[27%] right-[6vw] text-right">
        <p className="font-display text-[clamp(3.5rem,9vw,9rem)] leading-none font-semibold tracking-[-0.02em] text-ink tabular-nums [text-shadow:0_6px_50px_rgb(11_16_32/0.9)]">
          <Counter total={total} />
        </p>
        <p className="mt-3 ml-auto max-w-[16rem] rounded-xl bg-midnight/70 px-4 py-2 text-sm leading-snug font-medium text-ink">
          official trailers waiting inside, all free to watch
        </p>
      </Beat>

      {/* 3. Tonight's number one, framed on the wall. */}
      <Beat range={TOUR.poster} from={[0, 4]} to={[-7, -2]} className="top-[20%] left-[5vw] w-[clamp(150px,15vw,250px)]" style={{ rotate: "-3deg" }}>
        <div className="rounded-sm border-[6px] border-[#2a1230] bg-[#2a1230] shadow-[0_0_0_2px_rgb(230_180_80/0.7),0_26px_44px_-14px_rgb(0_0_0/0.9)]">
          <div className="relative aspect-2/3 overflow-hidden">
            <TitlePoster title={featured} alt="" sizes="250px" />
          </div>
        </div>
        <div className="mt-4 rounded-xl bg-midnight/80 p-3">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold-soft uppercase">No. 1 on trending today</p>
          <p className="mt-1 font-display text-xl leading-tight font-semibold text-ink">{featured.title}</p>
          {/* The one clickable thing in the poster beat: opens the fullscreen player. */}
          <PlayTrailerButton
            queue={[toPlayItem(featured, trailer)]}
            index={0}
            variant="bare"
            className="pointer-events-auto mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-soft"
          >
            Watch trailer →
          </PlayTrailerButton>
        </div>
      </Beat>

      {/* 4. Street notes (decoration: high tier only). */}
      {decorated && NOTES.map((note) => <Note key={note.text} {...note} />)}

      {/* 5. Genre signs on the walls you pass. */}
      {CHIPS.map((chip, i) => <GenreSign key={chip.label} chip={chip} start={0.255 + i * 0.022} />)}
    </div>
  );
}

/** A number that counts up with the scroll. Written straight into the text node, so React never re-renders. */
function Counter({ total }: { total: number }) {
  const { progress } = useStory();
  const ref = useRef<HTMLSpanElement>(null);
  const [a, b] = TOUR.counter;
  const show = (p: number) => {
    const t = Math.min(1, Math.max(0, (p - a) / (b - a - 0.05)));
    if (ref.current) ref.current.textContent = Math.round(total * (1 - (1 - t) ** 3)).toLocaleString();
  };
  useEffect(() => show(progress.get()));
  useMotionValueEvent(progress, "change", show);
  return <span ref={ref}>{total.toLocaleString()}</span>;
}

type NoteSpec = { text: string; range: Range; className: string; drift: readonly [number, number] };
// Placed near the things they name while the camera is still far back; each drifts outward as you walk in.
const NOTES: NoteSpec[] = [
  { text: "Chai stall: the kettle is always on", range: [0.045, 0.15], className: "right-[7vw] bottom-[27%]", drift: [3, 8] },
  { text: "A painted truck, parked for the show", range: [0.085, 0.19], className: "left-[7vw] bottom-[24%]", drift: [-3, -9] },
  { text: "Kites over every roof", range: [0.12, 0.22], className: "right-[16vw] top-[30%]", drift: [4, -6] },
  { text: "Festival lights, strung since morning", range: [0.16, 0.26], className: "left-[22vw] top-[40%]", drift: [-4, -4] },
];

function Note({ text, range, className, drift }: NoteSpec) {
  return (
    <Beat range={range} from={[0, 0]} to={[drift[0] * 1.6, drift[1] * 0.4]} className={className}>
      <p className="flex items-center gap-2 rounded-full bg-midnight/75 py-1.5 pr-4 pl-3 text-[0.8125rem] font-medium tracking-wide text-ink">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-gold-soft" />
        {text}
      </p>
    </Beat>
  );
}

type Chip = (typeof GENRE_SIGNS)[number] & { side: "left" | "right"; y: number };
// Where each sign hangs: alternating sides, at different heights.
const POSITIONS = [
  { side: "left", y: 56 },
  { side: "right", y: 44 },
  { side: "left", y: 38 },
  { side: "right", y: 60 },
  { side: "left", y: 64 },
] as const;
const CHIPS: Chip[] = GENRE_SIGNS.map((sign, i) => ({ ...sign, ...POSITIONS[i] }));

/**
 * A sign on a wall as the camera passes it. It slides out to the side, lights up in the middle of its
 * pass (a gold glow that only fades in and out) and is a real link to that genre's room on the page.
 */
function GenreSign({ chip, start }: { chip: Chip; start: number }) {
  const { progress } = useStory();
  const range: Range = [start, start + 0.075];
  const { opacity, display } = useBeat(range, 0.02, "flex");
  const left = chip.side === "left";
  const x = useTransform(progress, [range[0], range[1]], left ? ["30vw", "-3vw"] : ["58vw", "90vw"]);
  const scale = useTransform(progress, [range[0], range[1]], [0.7, 1.35]);
  const glow = useTransform(progress, [start + 0.015, start + 0.03, start + 0.055, start + 0.075], [0, 1, 1, 0]);
  return (
    <motion.a
      href={chip.href}
      className="pointer-events-auto absolute left-0 flex min-h-11 items-center rounded-full bg-[#1b0f2a]/90 px-5 text-sm font-semibold tracking-[0.18em] text-ink uppercase ring-1 ring-ink/30 focus-visible:ring-2 focus-visible:ring-gold"
      style={{ top: `${chip.y}%`, x, scale, opacity, display, willChange: "transform, opacity" }}
    >
      <motion.span aria-hidden="true" className="absolute inset-0 rounded-full shadow-[0_0_28px_6px_rgb(230_180_80/0.55)] ring-2 ring-gold" style={{ opacity: glow }} />
      <span className="relative">{chip.label}</span>
    </motion.a>
  );
}
