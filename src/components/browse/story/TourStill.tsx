import Link from "next/link";
import { GENRE_SIGNS } from "./genreSigns";
import type { Title } from "@/types/title";
import type { Trailer } from "@/types/tmdb";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { TitlePoster } from "../TitlePoster";
import { TonightDate } from "./TonightDate";

/**
 * The guided tour (TourBeats), standing still. Phones, tablets and anyone
 * who asked their device for less motion do not get the zoom, so they get
 * the same content as one calm block under the hero: Tonight, doors open at
 * seven, how many trailers are waiting, tonight's number one with a Watch
 * trailer button, and the genre signs as plain links. On desktop with motion
 * the zoom shows all of this, so CSS hides this block there (.nk-tour-still
 * in globals.css).
 */
export function TourStill({ featured, trailer, total }: { featured: Title; trailer: Trailer | null; total: number }) {
  return (
    <section aria-labelledby="tour-still-title" className="nk-tour-still gutter mx-auto grid max-w-5xl gap-8 py-(--space-block) md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)] md:items-center">
      <div>
        <h2 id="tour-still-title" className="font-display text-[clamp(2.75rem,9vw,5rem)] leading-none font-semibold tracking-[-0.02em] text-ink">
          Tonight.
        </h2>
        <p className="mt-3 text-sm font-semibold tracking-[0.22em] text-gold-soft uppercase">
          Doors open at seven<TonightDate />
        </p>
        <p className="mt-6 text-lg leading-relaxed text-ink/90">
          <span className="font-display text-3xl font-semibold text-ink tabular-nums">{total.toLocaleString()}</span> official trailers waiting inside, all free to watch.
        </p>
        <ul aria-label="Jump to a genre" className="mt-6 flex flex-wrap gap-2">
          {GENRE_SIGNS.map((sign) => (
            <li key={sign.label}>
              <a href={sign.href} className="inline-flex min-h-11 items-center rounded-full bg-surface px-5 text-sm font-semibold tracking-[0.14em] text-ink uppercase ring-1 ring-ink/25 transition-colors duration-150 ease-(--ease-ui) hover:ring-gold focus-visible:ring-2 focus-visible:ring-gold">
                {sign.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="w-full max-w-64">
        <div className="rounded-sm border-[6px] border-[#2a1230] bg-[#2a1230] shadow-[0_0_0_2px_rgb(230_180_80/0.7),0_26px_44px_-14px_rgb(0_0_0/0.9)]">
          <div className="relative aspect-2/3 overflow-hidden">
            <TitlePoster title={featured} alt={`Poster for ${featured.title}`} sizes="256px" />
          </div>
        </div>
        <p className="mt-4 text-xs font-semibold tracking-[0.2em] text-gold-soft uppercase">No. 1 on trending today</p>
        <p className="mt-1 font-display text-xl leading-tight font-semibold text-ink">{featured.title}</p>
        <div className="mt-3">
          <PlayTrailerButton queue={[toPlayItem(featured, trailer)]} index={0} />
        </div>
        <Link href={`/title/${featured.id}?type=${featured.mediaType}`} className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-ink-muted underline underline-offset-4 hover:text-ink">
          More about {featured.title}
        </Link>
      </div>
    </section>
  );
}
