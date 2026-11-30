import Image from "next/image";
import { formatReleaseDate } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { TitleWithTrailer } from "@/lib/tmdb-browse";
import { TrailerModal } from "./TrailerModal";

/** The newest official trailers as wide tiles: backdrop, film, trailer name and date. */
export function TrailerFeed({ items }: { items: TitleWithTrailer[] }) {
  if (items.length === 0) return <p className="mt-10 text-ink-muted">No new trailers right now. Check back soon.</p>;

  return (
    <ul className="mt-10 grid gap-x-4 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
      {items.map(({ title, trailer }) => {
        const backdrop = tmdbImageUrl(title.backdropPath ?? title.posterPath, "w780");
        const added = formatReleaseDate(trailer?.publishedAt.slice(0, 10));
        return (
          <li key={title.id}>
            <div className="relative aspect-video overflow-hidden rounded-xl bg-surface">
              {backdrop && <Image src={backdrop} alt="" fill sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 30vw" className="object-cover" />}
            </div>
            <h2 className="mt-3 font-display text-xl font-semibold text-ink">{title.title}</h2>
            <p className="mt-1 text-sm text-ink-muted">
              {trailer?.name}
              {added && <span> · added {added}</span>}
            </p>
            <div className="mt-3">
              <TrailerModal title={title.title} trailer={trailer} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
