import Image from "next/image";
import Link from "next/link";
import { formatReleaseDate } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { Title } from "@/types/title";
import { PlayQueue } from "../player/PlayQueue";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { RowScroller } from "../RowScroller";

/** Coming soon as wide cards with the opening date; Play steps through the list. */
export function ComingSoonRow({ titles }: { titles: Title[] }) {
  if (titles.length === 0) return null;
  return (
    <section aria-labelledby="coming-soon-heading" className="nk-reveal">
      <div className="gutter flex items-baseline justify-between gap-4">
        <h2 id="coming-soon-heading" className="font-display text-row-title font-semibold text-ink">Coming soon</h2>
        <Link href="/new-and-popular?tab=upcoming" className="inline-flex min-h-11 items-center text-sm font-medium text-ink/80 underline decoration-ink/30 underline-offset-4 hover:text-ink">
          All upcoming
        </Link>
      </div>
      <PlayQueue items={titles.map((title) => toPlayItem(title))}>
        <RowScroller label="Coming soon" cols="auto-cols-[82%] sm:auto-cols-[46%] md:auto-cols-[38%] lg:auto-cols-[28%] 2xl:auto-cols-[23%]">
          {titles.map((title, index) => {
            const image = tmdbImageUrl(title.backdropPath ?? title.posterPath, "w780");
            const date = formatReleaseDate(title.releaseDate);
            return (
              <li key={title.id} className="relative snap-start">
                <Link href={`/title/${title.id}?type=${title.mediaType}`} className="group/cs block">
                  <span className="relative block aspect-video overflow-hidden rounded-xl bg-surface ring-1 ring-ink/5">
                    {image && <Image src={image} alt="" fill sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 26vw" className="object-cover transition-transform duration-500 ease-(--ease-out-soft) group-hover/cs:scale-[1.03]" />}
                    {date && <span className="absolute bottom-2 left-2 rounded-full bg-midnight/85 px-2.5 py-1 text-xs font-semibold text-ink">Opens {date}</span>}
                  </span>
                  <span className="mt-2 block truncate text-sm font-medium text-ink">{title.title}</span>
                </Link>
                <div className="absolute top-2 right-2">
                  <PlayTrailerButton index={index} variant="icon" className="size-10" />
                </div>
              </li>
            );
          })}
        </RowScroller>
      </PlayQueue>
    </section>
  );
}
