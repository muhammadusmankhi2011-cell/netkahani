import Image from "next/image";
import { PlayIcon } from "lucide-react";
import { formatReleaseDate } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { TitleWithTrailer } from "@/lib/tmdb-browse";
import { PlayTrailerButton } from "./player/PlayTrailerButton";
import { toPlayItem } from "./player/types";

/**
 * The newest official trailers as wide tiles. The whole picture is the play
 * button, and the player steps through the feed with next/previous.
 */
export function TrailerFeed({ items }: { items: TitleWithTrailer[] }) {
  if (items.length === 0) return <p className="mt-10 text-ink-muted">No new trailers right now. Check back soon.</p>;
  const queue = items.map(({ title, trailer }) => toPlayItem(title, trailer));

  return (
    <ul className="mt-10 grid gap-x-4 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
      {items.map(({ title, trailer }, index) => {
        const backdrop = tmdbImageUrl(title.backdropPath ?? title.posterPath, "w780");
        const added = formatReleaseDate(trailer?.publishedAt.slice(0, 10));
        return (
          <li key={title.id}>
            <PlayTrailerButton queue={queue} index={index} variant="bare" className="group relative block aspect-video w-full overflow-hidden rounded-xl bg-surface text-left">
              {backdrop && <Image src={backdrop} alt="" fill sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 30vw" className="object-cover transition-transform duration-500 ease-(--ease-out-soft) group-hover:scale-[1.03]" />}
              <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-midnight/70 via-transparent to-transparent" />
              <span aria-hidden="true" className="absolute bottom-3 left-3 inline-flex size-12 items-center justify-center rounded-full bg-ink text-midnight shadow-lg transition-transform duration-200 ease-(--ease-out-soft) group-hover:scale-110">
                <PlayIcon className="size-5 translate-x-px fill-current" />
              </span>
            </PlayTrailerButton>
            <h2 className="mt-3 font-display text-xl font-semibold text-ink">{title.title}</h2>
            <p className="mt-1 text-sm text-ink-muted">
              {trailer?.name}
              {added && <span> · added {added}</span>}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
