import Link from "next/link";
import { formatRating } from "@/lib/format";
import type { Title } from "@/types/title";
import { PlayQueue } from "../player/PlayQueue";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { FactList } from "../FactList";
import { RowScroller } from "../RowScroller";
import { TitlePoster } from "../TitlePoster";
import { ShelfHeading } from "./ShelfHeading";

type PosterWallProps = { id: string; heading: string; description?: string; titles: Title[]; level?: "h2" | "h3" };

/**
 * The old cinema's lobby: big posters hung on a maroon wall in brass frames,
 * each under its own small lamp, at alternating heights like a real lobby
 * wall, with a brass plaque (year and rating) under each. Scrolls sideways
 * like every shelf (swipe, arrows, keyboard).
 */
export function PosterWall({ id, heading, description, titles, level }: PosterWallProps) {
  if (titles.length === 0) return null;
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="nk-defer nk-reveal relative isolate scroll-mt-20 py-(--space-block)">
      {/* The lobby wall: deep maroon with a whisper of jali, fading into the
          page at the top and bottom so it reads as a room, not a box. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent,rgb(61_16_38/0.55)_18%,rgb(61_16_38/0.55)_82%,transparent)]">
        <div className="nk-jali-texture absolute inset-0 opacity-[0.05] [mask-image:linear-gradient(180deg,transparent,black_25%,black_75%,transparent)]" />
      </div>
      <ShelfHeading id={`${id}-heading`} title={heading} description={description} as={level} />
      <PlayQueue items={titles.map((title) => toPlayItem(title))}>
        <RowScroller label={heading} cols="auto-cols-[58%] sm:auto-cols-[36%] md:auto-cols-[27%] lg:auto-cols-[19%] 2xl:auto-cols-[16%]">
          {titles.map((title, index) => {
            const rating = formatRating(title.voteAverage);
            return (
              // Every other poster hangs lower (from tablet up), like a lobby wall.
              <li key={title.id} className={`group/poster relative snap-start pt-10 ${index % 2 ? "md:pt-20" : ""}`}>
                {/* The lamp over the frame: a warm pool of light (decoration). */}
                <span aria-hidden="true" className="absolute top-2 left-1/2 h-24 w-3/4 -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(255_210_138/0.28),transparent)] opacity-70 transition-opacity duration-300 ease-(--ease-ui) group-hover/poster:opacity-100" />
                <Link
                  href={`/title/${title.id}?type=${title.mediaType}`}
                  className="relative block rounded-lg bg-[linear-gradient(135deg,#d9b46a,#8a5a1c)] p-1.5 shadow-[0_24px_40px_-18px_rgb(0_0_0/0.9)] transition-transform duration-200 ease-(--ease-ui) group-hover/poster:-translate-y-0.5"
                >
                  <span className="relative block aspect-2/3 overflow-hidden rounded-sm bg-surface">
                    <span className="absolute inset-0 transition-transform duration-500 ease-(--ease-ui) group-hover/poster:scale-[1.03]">
                      <TitlePoster title={title} alt="" sizes="(max-width: 640px) 56vw, (max-width: 1024px) 30vw, 18vw" />
                    </span>
                  </span>
                  <span className="sr-only">
                    {title.title}
                    {title.year !== null && `, ${title.year}`}
                    {rating && `, rated ${rating} out of 10`}
                  </span>
                </Link>
                {/* The brass plaque. */}
                <div className="mx-auto mt-3 w-fit max-w-full rounded-md border border-[#d9b46a]/35 bg-midnight/70 px-3 py-1.5 text-center">
                  <p className="truncate font-display text-sm font-semibold text-ink">{title.title}</p>
                  <FactList className="justify-center text-xs" facts={[title.year, rating ? `★ ${rating}` : null]} />
                </div>
                <div className={`absolute top-14 right-3 opacity-100 transition-opacity duration-200 pointer-fine:opacity-0 pointer-fine:group-hover/poster:opacity-100 pointer-fine:group-focus-within/poster:opacity-100 ${index % 2 ? "md:top-24" : ""}`}>
                  <PlayTrailerButton index={index} variant="icon" />
                </div>
              </li>
            );
          })}
        </RowScroller>
      </PlayQueue>
    </section>
  );
}
