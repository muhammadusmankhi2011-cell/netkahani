import "server-only";

import type { Title } from "@/types/title";
import type { Trailer } from "@/types/tmdb";
import { getClassics, genreShelf, getRecommendations, getUpcoming } from "./tmdb-browse";
import { getBestTrailer, getFeaturedTitle, getTonightsPicks, getTrending, getVideos } from "./tmdb";

/** Genre ids for the home page's shelves (TMDB's own ids). */
const SHELVES = { action: 28, drama: 18, adventure: 12, family: 10751, animation: 16, thriller: 53, horror: 27 } as const;
type ShelfName = keyof typeof SHELVES;

export type HomeJourney = {
  featured: Title;
  featuredTrailer: Trailer | null;
  picks: Title[];
  trending: Title[];
  upcoming: Title[];
  classics: Title[];
  spotlight: { title: Title; trailer: Trailer | null } | null;
  because: { seed: Title; titles: Title[] } | null;
  shelves: Record<ShelfName, Title[]>;
  /** How many different titles the page holds (each has an official trailer to open): the number in the tour. */
  total: number;
};

/**
 * Everything the home page shows, fetched in parallel (each request is
 * cached for an hour in tmdb-client.ts). Lists that fail come back empty,
 * and the page leaves those sections out rather than showing gaps.
 */
export async function getHomeJourney(): Promise<HomeJourney> {
  const names = Object.keys(SHELVES) as ShelfName[];
  const [featured, picks, trending, upcoming, classics, ...shelfLists] = await Promise.all([
    getFeaturedTitle(),
    getTonightsPicks(),
    getTrending(),
    getUpcoming(),
    getClassics(),
    ...names.map((name) => genreShelf(SHELVES[name])),
  ]);
  // Popular films belong to several genres, so the same title would turn up
  // in three chapters. Walk the page top to bottom and give each title to
  // the first chapter that shows it; later chapters skip it. Each chapter
  // shows at most `limit` titles, and only those count as seen.
  const seen = new Set<number>([featured.id, ...picks.map((title) => title.id)]);
  const take = (list: Title[], limit: number) => {
    const fresh = list.filter((title) => !seen.has(title.id)).slice(0, limit);
    fresh.forEach((title) => seen.add(title.id));
    return fresh;
  };
  const raw = Object.fromEntries(names.map((name, i) => [name, shelfLists[i] ?? []])) as Record<ShelfName, Title[]>;
  // Page order: action (Top 10), drama (spotlight and row), adventure
  // (mosaic of five, backdrops only), family and animation, thriller and
  // horror (five each). Classics are pre-2000 and don't overlap.
  const shelves: Record<ShelfName, Title[]> = {
    action: take(raw.action, 10),
    drama: take(raw.drama, 20),
    adventure: take(raw.adventure.filter((title) => title.backdropPath), 5),
    family: take(raw.family, 20),
    animation: take(raw.animation, 20),
    thriller: take(raw.thriller, 5),
    horror: take(raw.horror, 5),
  };

  // "Because you liked": seeded by a trending film other than the hero.
  const seed = trending.find((title) => title.mediaType === "movie" && title.id !== featured.id) ?? null;
  // The spotlight opens the drama chapter: its most popular film with a backdrop.
  const spotlightTitle = shelves.drama.find((title) => title.backdropPath) ?? null;

  const [featuredVideos, spotlightVideos, recommended] = await Promise.all([
    getVideos(featured.id, featured.mediaType),
    spotlightTitle ? getVideos(spotlightTitle.id, spotlightTitle.mediaType) : Promise.resolve([]),
    seed ? getRecommendations(seed) : Promise.resolve([]),
  ]);

  const everyTitle = new Set<number>([featured.id, ...picks.map((t) => t.id), ...trending.map((t) => t.id), ...upcoming.map((t) => t.id), ...classics.map((t) => t.id)]);
  Object.values(shelves).forEach((list) => list.forEach((t) => everyTitle.add(t.id)));

  return {
    total: everyTitle.size,
    featured,
    featuredTrailer: getBestTrailer(featuredVideos),
    picks,
    trending,
    upcoming: upcoming.slice(0, 14),
    classics,
    spotlight: spotlightTitle ? { title: spotlightTitle, trailer: getBestTrailer(spotlightVideos) } : null,
    because: seed && recommended.length > 0 ? { seed, titles: recommended } : null,
    shelves,
  };
}
