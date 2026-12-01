import Image from "next/image";
import Link from "next/link";
import { InfoIcon } from "lucide-react";
import { formatRating } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { Title } from "@/types/title";
import type { Trailer } from "@/types/tmdb";
import { Button } from "@/components/ui/button";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { FactList } from "../FactList";

type SpotlightProps = { id: string; title: Title; trailer: Trailer | null };

/**
 * One film given the whole width: a full-bleed backdrop moment between
 * shelves. The still runs edge to edge, the night closes in from the left
 * and the bottom where the words sit, and the trailer is one press away.
 */
export function Spotlight({ id, title, trailer }: SpotlightProps) {
  const backdrop = tmdbImageUrl(title.backdropPath, "original");
  const rating = formatRating(title.voteAverage);
  const href = `/title/${title.id}?type=${title.mediaType}`;
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="nk-reveal relative isolate grid min-h-[min(82svh,760px)] items-end overflow-hidden">
      {backdrop && (
        <Image src={backdrop} alt="" fill sizes="100vw" className="-z-10 object-cover object-[70%_30%]" />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-midnight via-midnight/75 to-midnight/5 md:bg-[linear-gradient(90deg,#0b1020_8%,rgb(11_16_32/0.82)_38%,rgb(11_16_32/0.1)_72%),linear-gradient(0deg,#0b1020,transparent_35%)]" />
      {/* Fades into the page above so the still has no hard top edge. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-28 bg-linear-to-b from-midnight to-transparent" />
      <div className="gutter relative max-w-3xl pt-40 pb-14 md:pb-20">
        <h3 id={`${id}-heading`} className="font-display text-section font-semibold tracking-[-0.02em] text-balance text-ink">
          {title.title}
        </h3>
        <FactList className="mt-3" facts={[title.year, rating ? `★ ${rating}` : null, ...title.genres.slice(0, 3)]} />
        <p className="mt-5 line-clamp-4 max-w-xl text-lg leading-relaxed text-pretty text-ink/90">{title.overview}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <PlayTrailerButton queue={[toPlayItem(title, trailer)]} index={0} />
          <Button asChild variant="secondary">
            <Link href={href} aria-label={`More info about ${title.title}`}>
              <InfoIcon aria-hidden="true" />
              More info
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
