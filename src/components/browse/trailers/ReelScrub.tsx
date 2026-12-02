"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { PlayIcon } from "lucide-react";
import { motion, useMotionValue, useScroll, useTransform } from "motion/react";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";
import { formatReleaseDate } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { TitleWithTrailer } from "@/lib/tmdb-browse";
import { PlayQueue } from "../player/PlayQueue";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { OpensIn } from "./OpensIn";

/**
 * "Coming up": the next films to open, as a reel of film frames, soonest
 * first. On desktop with motion the section sticks to the screen and your
 * scroll winds the reel sideways (the scroll is the crank): one transform,
 * no re-rendering while you scroll. Elsewhere (phones, tablets, reduced
 * motion) it is a plain strip you swipe, with snap points. Every frame opens
 * the fullscreen player on that trailer; its title links to its page.
 */
const PINNED_QUERY = `(min-width: 1024px) and ${MOTION_OK}`;

export function ReelScrub({ items }: { items: TitleWithTrailer[] }) {
  const pinned = useMediaQuery(PINNED_QUERY);
  if (items.length === 0) return null;
  const queue = items.map(({ title, trailer }) => toPlayItem(title, trailer));
  return (
    <PlayQueue items={queue}>
      {pinned ? <PinnedReel items={items} /> : <PlainReel items={items} />}
    </PlayQueue>
  );
}

function Heading() {
  return (
    <div className="gutter mx-auto w-full max-w-[1600px]">
      <h2 id="reel-heading" className="font-display text-section font-semibold text-balance text-ink">Coming up, soonest first</h2>
    </div>
  );
}

function Frame({ item, index, onFocus }: { item: TitleWithTrailer; index: number; onFocus?: () => void }) {
  const { title } = item;
  const image = tmdbImageUrl(title.backdropPath ?? title.posterPath, "w780");
  const date = title.releaseDate ?? null;
  return (
    <li onFocus={onFocus} className="w-[min(70vw,34rem)] shrink-0 snap-start">
      {/* A frame of film: sprocket holes above and below the picture. */}
      <div className="rounded-md bg-[#120a1c] px-2 py-3 ring-1 ring-ink/15">
        <div aria-hidden="true" className="mb-2 h-1.5 bg-[repeating-linear-gradient(to_right,rgb(244_239_230/0.3)_0_10px,transparent_10px_22px)]" />
        <PlayTrailerButton index={index} variant="bare" className="group/frame relative block aspect-video w-full overflow-hidden rounded-sm bg-surface text-left">
          {image && <Image src={image} alt="" fill sizes="(max-width: 1024px) 70vw, 34rem" className="object-cover transition-transform duration-500 ease-(--ease-out-soft) group-hover/frame:scale-[1.04]" />}
          <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-midnight/80 to-transparent" />
          <span aria-hidden="true" className="absolute bottom-3 left-3 inline-flex size-11 items-center justify-center rounded-full bg-ink text-midnight transition-transform duration-200 ease-(--ease-ui) group-hover/frame:scale-110">
            <PlayIcon className="size-5 translate-x-px fill-current" />
          </span>
        </PlayTrailerButton>
        <div aria-hidden="true" className="mt-2 h-1.5 bg-[repeating-linear-gradient(to_right,rgb(244_239_230/0.3)_0_10px,transparent_10px_22px)]" />
      </div>
      <h3 className="mt-3 font-display text-xl font-semibold text-balance text-ink">
        <Link href={`/title/${title.id}?type=${title.mediaType}`} className="nk-link">{title.title}</Link>
      </h3>
      <p className="mt-0.5 text-sm text-ink-muted">
        {date ? formatReleaseDate(date) : "Date to be announced"}
        {date && <OpensIn date={date} className="ml-2 font-medium text-gold-soft" />}
      </p>
    </li>
  );
}

function PlainReel({ items }: { items: TitleWithTrailer[] }) {
  return (
    <section id="reel" data-rail="reel" aria-labelledby="reel-heading" className="py-(--space-block)">
      <Heading />
      <ul className="gutter scrollbar-none mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scroll-padding-inline:var(--gutter,1rem)]">
        {items.map((item, i) => <Frame key={item.title.id} item={item} index={i} />)}
      </ul>
    </section>
  );
}

function PinnedReel({ items }: { items: TitleWithTrailer[] }) {
  const section = useRef<HTMLElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  const travel = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform([scrollYProgress, travel], ([p, t]: number[]) => -p * t);
  const fill = useTransform(scrollYProgress, [0, 1], [0.04, 1]);

  // How far the reel must travel (its width minus the screen) is also how much extra scroll the section
  // needs. Measured once and on resize, never per frame.
  useEffect(() => {
    const measure = () => {
      const el = strip.current;
      if (!el || !section.current) return;
      const t = Math.max(0, el.scrollWidth - document.documentElement.clientWidth);
      travel.set(t);
      section.current.style.height = `${window.innerHeight + t}px`;
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [travel, items.length]);

  // Tabbing to a frame that is off screen winds the reel (by scrolling the page) to it.
  const reveal = (index: number) => {
    const sec = section.current;
    if (!sec) return;
    const top = sec.getBoundingClientRect().top + window.scrollY;
    const t = travel.get();
    window.scrollTo({ top: top + (index / Math.max(1, items.length - 1)) * t, behavior: "auto" });
  };

  return (
    <section ref={section} id="reel" data-rail="reel" aria-labelledby="reel-heading">
      <div className="sticky top-0 flex h-svh flex-col justify-center gap-8 overflow-clip">
        <Heading />
        {/* The stage is overflow: clip (not hidden), so focusing a hidden frame can never slide the strip by itself. */}
        <motion.ul ref={strip} className="gutter flex w-max gap-6" style={{ x, willChange: "transform" }}>
          {items.map((item, i) => (
            <Frame key={item.title.id} item={item} index={i} onFocus={() => reveal(i)} />
          ))}
        </motion.ul>
        <div className="gutter mx-auto w-full max-w-[1600px]">
          <div aria-hidden="true" className="h-0.5 overflow-hidden rounded-full bg-ink/15">
            <motion.div className="h-full origin-left bg-gold" style={{ scaleX: fill }} />
          </div>
          <p aria-hidden="true" className="mt-3 text-xs tracking-[0.25em] text-ink-muted uppercase">Scroll to wind the reel</p>
        </div>
      </div>
    </section>
  );
}
