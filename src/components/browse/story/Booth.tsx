import Image from "next/image";
import Link from "next/link";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { Title } from "@/types/title";
import { PlayQueue } from "../player/PlayQueue";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { BoothBeam, DaysCounter } from "./BoothMotion";

/**
 * The projection booth: Coming soon, as the room behind the screen. A
 * projector throws a beam of light across the dark onto a screen that shows
 * the next film to open; its trailer plays on a click, and the days left
 * count up as the booth arrives. The reel of every opening date follows
 * (ComingSoonTimeline). Films come sorted by date, so the first is next.
 */
export function Booth({ next }: { next: Title }) {
  const image = tmdbImageUrl(next.backdropPath ?? next.posterPath, "w1280");
  const date = next.releaseDate && /^\d{4}-\d{2}-\d{2}$/.test(next.releaseDate) ? next.releaseDate : null;
  return (
    <section aria-labelledby="booth-heading" className="relative isolate overflow-hidden py-(--space-block)">
      <Sprockets />
      <div className="gutter relative grid items-center gap-8 py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-0">
        <div className="relative z-10 max-w-md">
          <p className="text-xs font-semibold tracking-[0.3em] text-gold-soft uppercase">The projection booth</p>
          <h2 id="booth-heading" className="mt-3 font-display text-section font-semibold text-balance text-ink">
            Next on the reel: {next.title}
          </h2>
          {date && <DaysCounter date={date} />}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <PlayQueue items={[toPlayItem(next)]}>
              <PlayTrailerButton index={0} />
            </PlayQueue>
            <Link href={`/title/${next.id}?type=${next.mediaType}`} className="nk-link inline-flex min-h-11 items-center font-semibold text-ink">
              Details
            </Link>
          </div>
        </div>

        <div className="relative">
          {/* The beam: from the projector window at the left edge, widening to the screen. */}
          <BoothBeam />
          <div className="relative aspect-video overflow-hidden rounded-md bg-surface shadow-[0_0_0_6px_#1b0b26,0_0_0_8px_rgb(230_180_80/0.5),0_40px_80px_-30px_rgb(247_191_122/0.35)]">
            {image && <Image src={image} alt="" fill sizes="(max-width: 1024px) 92vw, 54vw" className="object-cover" />}
            <div aria-hidden="true" className="nk-grain absolute inset-0" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Film-stock sprocket holes along the top and bottom of the booth. */
function Sprockets() {
  const holes = "bg-[repeating-linear-gradient(90deg,transparent_0_14px,rgb(244_239_230/0.16)_14px_26px,transparent_26px_40px)]";
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,#0b1020,#120a1c_30%,#120a1c_70%,#0b1020)]">
      <div className={`absolute inset-x-0 top-3 h-3 ${holes}`} />
      <div className={`absolute inset-x-0 bottom-3 h-3 ${holes}`} />
    </div>
  );
}
