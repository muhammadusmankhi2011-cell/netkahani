import Image from "next/image";
import Link from "next/link";
import { formatReleaseDate } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { TitleWithTrailer } from "@/lib/tmdb-browse";
import { PlayTrailerButton } from "./player/PlayTrailerButton";
import { toPlayItem } from "./player/types";

/**
 * Coming soon as wide cards: the backdrop, the opening date, and the
 * trailer right there (titles with a trailer come first).
 */
export function UpcomingList({ items }: { items: TitleWithTrailer[] }) {
  const queue = items.map(({ title, trailer }) => toPlayItem(title, trailer));
  if (items.length === 0) return <p className="text-ink-muted">No upcoming releases are listed right now. Check back soon.</p>;

  return (
    <ul className="grid gap-x-4 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
      {items.map(({ title }, index) => {
        const backdrop = tmdbImageUrl(title.backdropPath ?? title.posterPath, "w780");
        const date = formatReleaseDate(title.releaseDate);
        return (
          <li key={title.id} className="flex flex-col">
            <Link href={`/title/${title.id}?type=${title.mediaType}`} className="group relative block aspect-video overflow-hidden rounded-xl bg-surface">
              {backdrop && <Image src={backdrop} alt="" fill sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 30vw" className="object-cover transition-transform duration-500 ease-(--ease-out-soft) group-hover:scale-[1.03]" />}
              <span className="sr-only">{title.title}</span>
              {date && (
                <span className="absolute top-3 left-3 rounded-full bg-midnight/85 px-3 py-1 text-xs font-semibold text-ink">
                  Opens {date}
                </span>
              )}
            </Link>
            <h3 className="mt-3 font-display text-xl font-semibold text-ink">{title.title}</h3>
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-muted">{title.overview || "No synopsis yet."}</p>
            <div className="mt-3">
              <PlayTrailerButton queue={queue} index={index} variant="secondary" unavailableClassName="text-sm text-ink-muted" />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
