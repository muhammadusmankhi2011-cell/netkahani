import Image from "next/image";
import Link from "next/link";
import { PlayIcon } from "lucide-react";
import { formatReleaseDate } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { TitleWithTrailer } from "@/lib/tmdb-browse";
import { PlayTrailerButton } from "./player/PlayTrailerButton";
import { toPlayItem } from "./player/types";
import { HoverPreview } from "./trailers/HoverPreview";
import { OpensIn } from "./trailers/OpensIn";

const FEED_GRID = "grid gap-x-4 gap-y-10 sm:grid-cols-2 xl:grid-cols-3";

/**
 * The newest official trailers. The newest one is the feature: a wide tile
 * with its story beside it. The rest are tiles in a grid. On every tile the
 * whole picture is the play button (it opens the player, which steps
 * through the feed with next/previous); the title links to its page.
 */
const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export function TrailerFeed({ items }: { items: TitleWithTrailer[] }) {
  if (items.length === 0) {
    // getTrailerFeed returns an empty list both when TMDB has nothing and
    // when it didn't answer, so offer a reload either way.
    return (
      <div>
        <p className="text-lg text-ink">No trailers came back from TMDB just now.</p>
        <p className="mt-1 text-ink-muted">It may be busy. Reload the page in a moment, or browse a genre meanwhile.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/trailers" className="nk-chip font-semibold">Reload trailers</Link>
          <Link href="/genres" className="nk-chip">Browse genres</Link>
        </div>
      </div>
    );
  }
  const queue = items.map(({ title, trailer }) => toPlayItem(title, trailer));
  // The newest trailer stands on the booth screen above (BoothHero), so the feed starts at the next one.
  if (items.length < 2) return null;
  const [, first, ...rest] = items;
  // The rest, grouped by the month each trailer was published (newest first,
  // as the feed already is), so the page reads as a timeline, not one grid.
  const months = new Map<string, number[]>();
  rest.forEach((item, i) => {
    const date = item.trailer?.publishedAt.slice(0, 10);
    const key = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? MONTH.format(new Date(`${date}T00:00:00Z`)) : "Earlier";
    months.set(key, [...(months.get(key) ?? []), i + 2]);
  });

  return (
    <div id="feed" data-rail="feed" className="flex scroll-mt-20 flex-col gap-(--space-block)">
      <article className="nk-scrub grid items-center gap-6 lg:grid-cols-[3fr_2fr] lg:gap-10">
        <h2 className="sr-only">Featured trailer</h2>
        <TrailerTile item={first} index={1} queue={queue} sizes="(max-width: 1024px) 92vw, 58vw" big />
        <div>
          <h3 className="font-display text-section font-semibold tracking-[-0.02em] text-balance text-ink">
            <Link href={`/title/${first.title.id}?type=${first.title.mediaType}`} className="nk-link">{first.title.title}</Link>
          </h3>
          <TrailerMeta item={first} />
          <p className="mt-4 line-clamp-4 max-w-lg leading-relaxed text-pretty text-ink/85">{first.title.overview}</p>
          <PlayTrailerButton queue={queue} index={1} className="mt-6" />
        </div>
      </article>
      {[...months].map(([month, indexes]) => (
        <section key={month} aria-label={`Trailers from ${month}`} className="nk-scrub">
          <h2 className="flex items-center gap-4 font-display text-row-title font-semibold text-ink">
            {month}
            <span aria-hidden="true" className="h-px flex-1 bg-ink/15" />
          </h2>
          <ul className={`mt-5 ${FEED_GRID}`}>
            {indexes.map((index) => {
              const item = items[index];
              return (
                <li key={item.title.id}>
                  <TrailerTile item={item} index={index} queue={queue} sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 30vw" />
                  <h3 className="mt-3 font-display text-xl font-semibold text-balance text-ink">
                    <Link href={`/title/${item.title.id}?type=${item.title.mediaType}`} className="nk-link">{item.title.title}</Link>
                  </h3>
                  <TrailerMeta item={item} />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

type TileProps = { item: TitleWithTrailer; index: number; queue: ReturnType<typeof toPlayItem>[]; sizes: string; big?: boolean };

function TrailerTile({ item, index, queue, sizes, big = false }: TileProps) {
  const backdrop = tmdbImageUrl(item.title.backdropPath ?? item.title.posterPath, big ? "w1280" : "w780");
  return (
    <HoverPreview videoKey={item.trailer?.key ?? null} title={item.title.title}>
    <PlayTrailerButton queue={queue} index={index} variant="bare" className="group/tile relative block aspect-video w-full overflow-hidden rounded-2xl bg-surface text-left ring-1 ring-ink/8 transition-transform duration-200 ease-(--ease-ui) hover:-translate-y-0.5 active:scale-[0.985]">
      {backdrop && <Image src={backdrop} alt="" fill sizes={sizes} priority={big} className="object-cover transition-transform duration-500 ease-(--ease-ui) group-hover/tile:scale-[1.03]" />}
      <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-midnight/80 via-midnight/5 to-transparent" />
      {/* The play disc: ink, with a warm glow that fades in on hover. */}
      <span
        aria-hidden="true"
        className={`absolute bottom-4 left-4 inline-flex items-center justify-center rounded-full bg-ink text-midnight shadow-[0_10px_24px_-10px_rgb(0_0_0/0.9)] transition-transform duration-200 ease-(--ease-ui) group-hover/tile:scale-105 ${big ? "size-16" : "size-12"}`}
      >
        <span className="absolute -inset-2 rounded-full bg-[radial-gradient(closest-side,rgb(247_191_122/0.5),transparent)] opacity-0 transition-opacity duration-300 ease-(--ease-ui) group-hover/tile:opacity-100" />
        <PlayIcon className={`relative translate-x-px fill-current ${big ? "size-7" : "size-5"}`} />
      </span>
    </PlayTrailerButton>
    </HoverPreview>
  );
}

function TrailerMeta({ item }: { item: TitleWithTrailer }) {
  const added = formatReleaseDate(item.trailer?.publishedAt.slice(0, 10));
  return (
    <p className="mt-1 text-sm text-ink-muted">
      {item.trailer?.name}
      {added && <span className="block text-xs">Added {added}</span>}
      {item.title.releaseDate && <OpensIn date={item.title.releaseDate} className="block text-xs font-medium text-gold-soft" />}
    </p>
  );
}

/** Loading shape: the feature, then tiles, in the same layout. */
export function TrailerFeedSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-(--space-block)">
      <div className="grid items-center gap-6 lg:grid-cols-[3fr_2fr] lg:gap-10">
        <div className="nk-skeleton aspect-video rounded-2xl" />
        <div>
          <div className="nk-skeleton h-12 w-3/4 rounded-lg" />
          <div className="nk-skeleton mt-4 h-4 w-1/2 rounded" />
          <div className="nk-skeleton mt-6 h-20 w-full rounded-lg" />
        </div>
      </div>
      <div className={FEED_GRID}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i}>
            <div className="nk-skeleton aspect-video rounded-2xl" />
            <div className="nk-skeleton mt-3 h-5 w-2/3 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
