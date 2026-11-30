// Rendered only inside TonightsPicks (a client component), so it needs no
// "use client" of its own.
import Link from "next/link";
import type { Ref } from "react";
import { motion } from "motion/react";
import { InfoIcon, RotateCcwIcon, StarIcon } from "lucide-react";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";
import type { Title } from "@/types/title";
import { OrnateFrame } from "../frame/OrnateFrame";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { TitlePoster } from "../TitlePoster";
import { CardBackArt } from "./CardBackArt";
import { FlipLight } from "./FlipLight";

const KIND = { movie: "Film", tv: "Series" } as const;

type PickCardProps = {
  title: Title;
  index: number;
  total: number;
  flipped: boolean;
  /** Only the centre card is interactive; side cards are clicked to centre them. */
  interactive: boolean;
  onFront: () => void;
  onUnflip: () => void;
  frontRef?: Ref<HTMLButtonElement>;
  backRef?: Ref<HTMLButtonElement>;
};

/**
 * The centre card of Tonight's picks: two faces on a 3D flipper. The face
 * turned away is `inert`, so keyboard and screen-reader users only ever
 * reach the side they can see. The flip is rotateY (a transform), and
 * it is instant under reduced motion.
 */
export function PickCard({ title, index, total, flipped, interactive, onFront, onUnflip, frontRef, backRef }: PickCardProps) {
  const position = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  const backId = `pick-${title.id}-details`;
  const detailHref = `/title/${title.id}?type=${title.mediaType}`;
  // Reduced motion (read live): the card turns over instantly.
  const motionOk = useMediaQuery(MOTION_OK, true);
  const flipDuration = motionOk ? 0.7 : 0;
  // Positions below are in % of the card, so they scale with the frame and
  // stay clear of its crest, corner ornaments and side diamonds.

  return (
    <motion.div
      className="relative size-full transform-3d"
      animate={{ rotateY: flipped ? 180 : 0 }}
      transition={{ duration: flipDuration, ease: [0.65, 0, 0.35, 1] }}
    >
      {/* Front: framed poster with its position tab and title plate. */}
      <button
        ref={frontRef}
        type="button"
        onClick={onFront}
        tabIndex={interactive ? undefined : -1}
        inert={flipped}
        aria-expanded={flipped}
        aria-controls={backId}
        aria-label={`${title.title}: show details`}
        className="absolute inset-0 overflow-hidden rounded-2xl text-left backface-hidden shadow-[0_28px_48px_-16px_rgb(0_0_0/0.85),0_0_0_1px_rgb(0_0_0/0.4)]"
      >
        <TitlePoster title={title} alt="" sizes="(max-width: 640px) 64vw, (max-width: 768px) 38vw, (max-width: 1024px) 30vw, 320px" />
        <span className="absolute top-[8%] left-1/2 -translate-x-1/2 rounded-full bg-midnight/75 px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-wide text-ink/85 tabular-nums">
          {position}
        </span>
        <span className="absolute inset-x-[12%] bottom-[10%] rounded-lg border border-ink/15 bg-maroon/90 px-3 py-2.5 text-center shadow-[0_8px_24px_-8px_rgb(0_0_0/0.6)]">
          <span className="block font-display text-lg leading-tight font-semibold text-balance text-ink">{title.title}</span>
          <span className="mt-0.5 block text-xs text-ink/75">
            {KIND[title.mediaType]}
            {title.year !== null && `, ${title.year}`}
          </span>
        </span>
        <FlipLight flipped={flipped} duration={flipDuration} />
        <OrnateFrame />
      </button>

      {/* Back: the details. Pre-rotated so it faces the viewer after the flip. */}
      <div
        id={backId}
        inert={!flipped}
        className="absolute inset-0 flex rotate-y-180 flex-col overflow-hidden rounded-2xl bg-midnight px-[11%] pt-[13%] pb-[9%] backface-hidden shadow-[0_28px_48px_-16px_rgb(0_0_0/0.85),0_0_0_1px_rgb(0_0_0/0.4)]"
      >
        <CardBackArt />
        <div className="relative flex min-h-0 flex-1 flex-col">
          <h3 className="font-display text-lg leading-tight font-semibold text-balance text-ink sm:text-2xl">{title.title}</h3>
          <p className="mt-1.5 text-xs text-ink-muted">
            {KIND[title.mediaType]}
            {title.year !== null && `, ${title.year}`}
            {title.genres.length > 0 && `, ${title.genres.join(" and ")}`}
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-sm text-ink">
            <StarIcon className="size-3.5 fill-current text-ink-muted" aria-hidden="true" />
            <span className="tabular-nums">{title.voteAverage.toFixed(1)}</span>
            <span className="sr-only">out of 10</span>
          </p>
          {/* A fine rule separates the facts from the story (rose, not gold:
              gold is kept for the frame and the main button). */}
          <span aria-hidden="true" className="mt-4 block h-px w-10 bg-dusk-rose/80" />
          <p className="mt-4 line-clamp-3 text-[0.9375rem] leading-relaxed text-pretty text-ink/90 sm:line-clamp-6 sm:text-base">{title.overview}</p>
          {/* One row: Play trailer fills it; More info and Flip back are square
              icon buttons (named for screen readers), so the story gets the room. */}
          <div className="mt-auto flex gap-2 pt-4">
            <PlayTrailerButton index={index} className="h-11 flex-1 px-4 text-sm" />
            <Link
              href={detailHref}
              aria-label={`More info about ${title.title}`}
              title="More info"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-ink/25 text-ink opacity-80 transition-[opacity,transform] duration-200 ease-(--ease-out-soft) hover:-translate-y-px hover:opacity-100 active:translate-y-px"
            >
              <InfoIcon className="size-4" aria-hidden="true" />
            </Link>
            <button
              ref={backRef}
              type="button"
              onClick={onUnflip}
              aria-label="Flip back"
              title="Flip back"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-ink/25 text-ink opacity-80 transition-[opacity,transform] duration-200 ease-(--ease-out-soft) hover:-translate-y-px hover:opacity-100 active:translate-y-px"
            >
              <RotateCcwIcon className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        <FlipLight flipped={flipped} duration={flipDuration} />
        <OrnateFrame />
      </div>
    </motion.div>
  );
}
