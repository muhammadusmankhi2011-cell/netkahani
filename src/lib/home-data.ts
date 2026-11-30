import "server-only";

import type { Title } from "@/types/title";
import type { Trailer } from "@/types/tmdb";
import { getClassics, genreShelf, getPopularPage, getRecommendations, getUpcoming } from "./tmdb-browse";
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
};

/**
 * Everything the home page shows, fetched in parallel (each request is
 * cached for an hour in tmdb-client.ts). Lists that fail come back empty,
 * and the page leaves those sections out rather than showing gaps.
 */
export async function getHomeJourney(): Promise<HomeJourney> {
  const names = Object.keys(SHELVES) as ShelfName[];
  const [featured, picks, trending, upcoming, classics, popular, ...shelfLists] = await Promise.all([
    getFeaturedTitle(),
    getTonightsPicks(),
    getTrending(),
    getUpcoming(),
    getClassics(),
    getPopularPage(),
    ...names.map((name) => genreShelf(SHELVES[name])),
  ]);

  // "Because you liked": seeded by a trending film other than the hero.
  const seed = trending.find((title) => title.mediaType === "movie" && title.id !== featured.id) ?? null;
  // The spotlight: a popular film with a backdrop that isn't the hero, the
  // seed or already in the Top 10, so the page doesn't repeat itself.
  const shown = new Set([featured.id, seed?.id, ...trending.slice(0, 10).map((title) => title.id)]);
  const spotlightTitle = popular.titles.find((title) => title.backdropPath && !shown.has(title.id)) ?? null;

  const [featuredVideos, spotlightVideos, recommended] = await Promise.all([
    getVideos(featured.id, featured.mediaType),
    spotlightTitle ? getVideos(spotlightTitle.id, spotlightTitle.mediaType) : Promise.resolve([]),
    seed ? getRecommendations(seed) : Promise.resolve([]),
  ]);

  return {
    featured,
    featuredTrailer: getBestTrailer(featuredVideos),
    picks,
    trending,
    upcoming: upcoming.slice(0, 14),
    classics,
    spotlight: spotlightTitle ? { title: spotlightTitle, trailer: getBestTrailer(spotlightVideos) } : null,
    because: seed && recommended.length > 0 ? { seed, titles: recommended } : null,
    shelves: Object.fromEntries(names.map((name, i) => [name, shelfLists[i] ?? []])) as Record<ShelfName, Title[]>,
  };
}
