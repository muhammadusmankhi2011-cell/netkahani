import Image from "next/image";
import Link from "next/link";
import { InfoIcon } from "lucide-react";
import { formatRating } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { Title } from "@/types/title";
import type { Trailer } from "@/types/tmdb";
import { Button } from "@/components/ui/button";
import { FramedPanel } from "../frame/FramedPanel";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";

/**
 * One film given the whole width: its backdrop, story and trailer, in the
 * ornate frame (featured items are the only ones that get it).
 */
export function Spotlight({ title, trailer }: { title: Title; trailer: Trailer | null }) {
  const backdrop = tmdbImageUrl(title.backdropPath, "original");
  const rating = formatRating(title.voteAverage);
  const href = `/title/${title.id}?type=${title.mediaType}`;
  return (
    <section aria-labelledby="spotlight-heading" className="nk-reveal gutter">
      <FramedPanel tone="night" glow className="overflow-hidden">
        <div className="relative grid min-h-[min(70svh,560px)] items-end">
          {backdrop && <Image src={backdrop} alt="" fill sizes="(max-width: 1440px) 100vw, 1440px" className="object-cover" />}
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-midnight via-midnight/70 to-midnight/10 md:bg-linear-to-r md:from-midnight md:via-midnight/75 md:to-transparent" />
          <div className="relative max-w-xl p-6 sm:p-10">
            <p className="text-sm font-medium text-ink-muted">Spotlight</p>
            <h2 id="spotlight-heading" className="mt-1 font-display text-section font-semibold text-balance text-ink">{title.title}</h2>
            <p className="mt-2 text-sm text-ink-muted">
              {[title.year, rating ? `★ ${rating}` : null, title.genres.slice(0, 3).join(", ")].filter(Boolean).join(" · ")}
            </p>
            <p className="mt-4 line-clamp-4 leading-relaxed text-pretty text-ink/90">{title.overview}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <PlayTrailerButton queue={[toPlayItem(title, trailer)]} index={0} />
              <Button asChild variant="secondary">
                <Link href={href} aria-label={`More info about ${title.title}`}>
                  <InfoIcon aria-hidden="true" />
                  More info
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </FramedPanel>
    </section>
  );
}
