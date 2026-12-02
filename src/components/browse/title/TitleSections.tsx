import Image from "next/image";
import { PlayIcon } from "lucide-react";
import { formatReleaseDate } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { Title } from "@/types/title";
import type { CastMember, Trailer } from "@/types/tmdb";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { RowScroller } from "../RowScroller";

/**
 * The title page's lower sections: every official trailer as a thumbnail
 * (each plays in the shared player, which steps through them), and the
 * cast with their photos. Both scroll sideways like the shelves.
 */

export function TrailerThumbs({ title, trailers }: { title: Title; trailers: Trailer[] }) {
  if (trailers.length === 0) return null;
  // One queue entry per video: same title, a different trailer each.
  const queue = trailers.map((trailer) => toPlayItem(title, trailer));
  return (
    <section id="trailers" data-rail="trailers" aria-labelledby="trailers-heading" className="nk-scrub scroll-mt-20">
      <h2 id="trailers-heading" className="gutter font-display text-row-title font-semibold text-ink">
        {trailers.length === 1 ? "Official trailer" : `Official trailers and teasers (${trailers.length})`}
      </h2>
      <RowScroller label="Official trailers" cols="auto-cols-[80%] sm:auto-cols-[46%] md:auto-cols-[36%] lg:auto-cols-[27%] 2xl:auto-cols-[22%]">
        {trailers.map((trailer, index) => {
          const added = formatReleaseDate(trailer.publishedAt.slice(0, 10));
          return (
            <li key={trailer.id} className="snap-start">
              <PlayTrailerButton queue={queue} index={index} variant="bare" className="group/thumb relative block aspect-video w-full overflow-hidden rounded-xl bg-surface text-left ring-1 ring-ink/8 transition-transform duration-200 ease-(--ease-ui) hover:-translate-y-0.5 active:scale-[0.985]">
                {/* YouTube's own still for the video (i.ytimg.com, allowed in next.config). */}
                <Image src={`https://i.ytimg.com/vi/${trailer.key}/hqdefault.jpg`} alt="" fill sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 26vw" className="object-cover transition-transform duration-500 ease-(--ease-ui) group-hover/thumb:scale-[1.03]" />
                <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-midnight/80 to-transparent" />
                <span aria-hidden="true" className="absolute bottom-3 left-3 inline-flex size-11 items-center justify-center rounded-full bg-ink text-midnight transition-transform duration-200 ease-(--ease-ui) group-hover/thumb:scale-105">
                  <PlayIcon className="size-5 translate-x-px fill-current" />
                </span>
              </PlayTrailerButton>
              <p className="mt-2.5 line-clamp-2 text-sm font-semibold text-ink">{trailer.name}</p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {trailer.type}
                {added && `, ${added}`}
              </p>
            </li>
          );
        })}
      </RowScroller>
    </section>
  );
}

export function CastRow({ cast }: { cast: CastMember[] }) {
  if (cast.length === 0) return null;
  return (
    <section id="cast" data-rail="cast" aria-labelledby="cast-heading" className="nk-scrub scroll-mt-20">
      <h2 id="cast-heading" className="gutter font-display text-row-title font-semibold text-ink">Cast</h2>
      <RowScroller label="Cast" cols="auto-cols-[38%] sm:auto-cols-[24%] md:auto-cols-[18%] lg:auto-cols-[12.5%] 2xl:auto-cols-[10.5%]">
        {cast.map((person) => {
          const photo = tmdbImageUrl(person.profilePath, "w185");
          return (
            <li key={`${person.name}-${person.character}`} className="snap-start">
              {/* Not links (there are no person pages), so the row's arrow keys skip them. */}
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface ring-1 ring-ink/8">
                {photo ? (
                  <Image src={photo} alt="" fill sizes="(max-width: 640px) 36vw, (max-width: 1024px) 20vw, 12vw" className="object-cover object-top" />
                ) : (
                  <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-linear-to-br from-maroon/50 to-surface font-display text-3xl font-semibold text-ink/80">
                    {initials(person.name)}
                  </span>
                )}
              </div>
              <p className="mt-2.5 line-clamp-2 text-sm font-semibold text-ink">{person.name}</p>
              {person.character && <p className="mt-0.5 line-clamp-2 text-xs text-ink-muted">{person.character}</p>}
            </li>
          );
        })}
      </RowScroller>
    </section>
  );
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
