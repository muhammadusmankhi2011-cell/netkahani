import { Suspense } from "react";
import type { Metadata } from "next";
import { ChapterRail } from "@/components/browse/ChapterRail";
import { TrailerFeed, TrailerFeedSkeleton } from "@/components/browse/TrailerFeed";
import { toPlayItem } from "@/components/browse/player/types";
import { BoothHero } from "@/components/browse/trailers/BoothHero";
import { ReelScrub } from "@/components/browse/trailers/ReelScrub";
import { SegmentedLinks } from "@/components/ui/segmented";
import { TRAILER_FILTERS, filterHref, parseTrailerFilter, type TrailerFilter } from "@/lib/trailer-filters";
import { getNowPlaying, getPopularPage, getTrailerFeed, getUpcomingWithTrailers, withTrailers, type TitleWithTrailer } from "@/lib/tmdb-browse";

export const metadata: Metadata = {
  title: "Trailers",
  description: "The newest official trailers from films in cinemas now and opening soon, straight from the projection booth.",
};

type Props = { searchParams: Promise<{ filter?: string | string[] }> };

const RAIL = [
  { id: "screen", label: "The screen" },
  { id: "reel", label: "Coming up" },
  { id: "feed", label: "More trailers" },
];

/**
 * Trailers, as a projection booth: the newest trailer on the screen under
 * a beam of light, filters, a reel of what opens next that your scroll
 * winds sideways, then the rest by month. Every trailer opens the
 * fullscreen player. The filter lives in the URL (?filter=upcoming).
 */
export default function TrailersPage({ searchParams }: Props) {
  return (
    <>
      <ChapterRail items={RAIL} label="Chapters of the trailers page" />
      <Suspense fallback={<TrailersSkeleton />}>
        <Booth searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function itemsFor(filter: TrailerFilter): Promise<TitleWithTrailer[]> {
  const newestFirst = (list: TitleWithTrailer[]) =>
    list.filter((item) => item.trailer).sort((a, b) => (b.trailer?.publishedAt ?? "").localeCompare(a.trailer?.publishedAt ?? ""));
  switch (filter) {
    case "upcoming":
      return (await getUpcomingWithTrailers()).filter((item) => item.trailer);
    case "now-playing":
      return newestFirst(await withTrailers(await getNowPlaying()));
    case "popular":
      return newestFirst(await withTrailers((await getPopularPage()).titles.slice(0, 20)));
    default:
      return getTrailerFeed();
  }
}

async function Booth({ searchParams }: Props) {
  const filter = parseTrailerFilter((await searchParams).filter);
  const [items, upcoming] = await Promise.all([itemsFor(filter), getUpcomingWithTrailers()]);
  const queue = items.map(({ title, trailer }) => toPlayItem(title, trailer));
  const reel = upcoming
    .filter((item) => item.trailer && item.title.releaseDate)
    .sort((a, b) => (a.title.releaseDate ?? "").localeCompare(b.title.releaseDate ?? ""))
    .slice(0, 12);
  return (
    <>
      <BoothHero
        latest={items[0] ?? null}
        queue={queue}
        filters={<SegmentedLinks label="Trailer filters" value={filter} items={TRAILER_FILTERS.map((f) => ({ ...f, href: filterHref(f.value) }))} />}
      />
      <ReelScrub items={reel} />
      <section aria-label="More trailers" className="gutter mx-auto max-w-[1600px] pt-8 pb-(--space-section)">
        <TrailerFeedOrEmpty items={items} />
      </section>
    </>
  );
}

/** One trailer (or none) fills only the screen; the empty state is for no trailers at all. */
function TrailerFeedOrEmpty({ items }: { items: TitleWithTrailer[] }) {
  return <TrailerFeed items={items} />;
}

function TrailersSkeleton() {
  return (
    <div role="status" className="gutter mx-auto max-w-[1600px] pt-32">
      <span className="sr-only">Loading trailers…</span>
      <div aria-hidden="true" className="grid gap-10 lg:grid-cols-[5fr_6fr]">
        <div>
          <div className="nk-skeleton h-4 w-40 rounded" />
          <div className="nk-skeleton mt-4 h-16 w-3/4 rounded-xl" />
          <div className="nk-skeleton mt-4 h-5 w-2/3 rounded" />
        </div>
        <div className="nk-skeleton aspect-video rounded-xl" />
      </div>
      <div className="mt-14">
        <TrailerFeedSkeleton />
      </div>
    </div>
  );
}
