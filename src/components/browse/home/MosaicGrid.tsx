import Image from "next/image";
import Link from "next/link";
import { formatRating } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { Title } from "@/types/title";
import { FactList } from "../FactList";
import { PlayQueue } from "../player/PlayQueue";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { ShelfHeading } from "./ShelfHeading";

type MosaicGridProps = { id: string; heading: string; description?: string; titles: Title[]; link?: { href: string; label: string }; level?: "h2" | "h3" };

/**
 * A mosaic of wide stills: one big tile and four small ones, like a page of
 * a travel album. Wide pictures suit adventure (landscapes, not faces).
 * Titles without a backdrop are skipped, so no tile is ever empty.
 */
export function MosaicGrid({ id, heading, description, titles, link, level }: MosaicGridProps) {
  const tiles = titles.filter((title) => title.backdropPath).slice(0, 5);
  if (tiles.length < 3) return null;
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="nk-defer nk-reveal scroll-mt-20">
      <ShelfHeading id={`${id}-heading`} title={heading} description={description} link={link} as={level} />
      <PlayQueue items={tiles.map((title) => toPlayItem(title))}>
        <ul className="gutter mt-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {tiles.map((title, index) => (
            <MosaicTile key={title.id} title={title} index={index} big={index === 0} />
          ))}
        </ul>
      </PlayQueue>
    </section>
  );
}

function MosaicTile({ title, index, big }: { title: Title; index: number; big: boolean }) {
  const image = tmdbImageUrl(title.backdropPath, big ? "w1280" : "w780");
  const rating = formatRating(title.voteAverage);
  return (
    <li className={`group/tile relative ${big ? "col-span-2 lg:row-span-2" : ""}`}>
      <Link
        href={`/title/${title.id}?type=${title.mediaType}`}
        className={`relative flex h-full flex-col justify-end overflow-hidden rounded-2xl bg-surface ring-1 ring-ink/8 transition-transform duration-200 ease-(--ease-ui) group-hover/tile:-translate-y-0.5 ${big ? "aspect-video lg:aspect-auto" : "aspect-video"}`}
      >
        {image && (
          <Image
            src={image}
            alt=""
            fill
            sizes={big ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 1024px) 50vw, 25vw"}
            className="object-cover transition-transform duration-500 ease-(--ease-ui) group-hover/tile:scale-[1.03]"
          />
        )}
        <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-midnight/95 via-midnight/30 to-transparent" />
        <span className={`relative block ${big ? "p-5 sm:p-7" : "p-3 sm:p-4"}`}>
          <span className={`block font-display font-semibold text-balance text-ink ${big ? "text-2xl sm:text-4xl" : "text-base sm:text-lg"}`}>{title.title}</span>
          {big && <FactList className="mt-2" facts={[title.year, rating ? `★ ${rating}` : null, ...title.genres.slice(0, 2)]} />}
          {big && title.overview && <span className="mt-3 line-clamp-2 block max-w-lg text-pretty text-ink/85 max-sm:hidden">{title.overview}</span>}
        </span>
      </Link>
      <div className="absolute top-3 right-3">
        <PlayTrailerButton index={index} variant="icon" />
      </div>
    </li>
  );
}
