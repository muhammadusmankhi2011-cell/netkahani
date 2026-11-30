import "server-only";

import type { Title } from "@/types/title";
import type { Trailer } from "@/types/tmdb";
import type { GenreSort } from "./genres";
import { request, today } from "./tmdb-client";
import { mapTitle, mapVideo } from "./tmdb-mapping";
import type { TmdbListResponse, TmdbVideoResponse } from "./tmdb-types";
import { getBestTrailer } from "./trailer";

/**
 * Browse lists beyond the basics in tmdb.ts: genre pages with sort and
 * paging, coming soon, now playing, the trailer feed and recommendations.
 * Each returns an empty list when TMDB is unavailable; the pages show an
 * empty state instead of breaking.
 */

export type Page = { titles: Title[]; page: number; hasMore: boolean };
export type TitleWithTrailer = { title: Title; trailer: Trailer | null };

// TMDB serves up to 500 pages; a genre page stops offering "Load more" well
// before that, so nobody scrolls into page 300 of obscure titles.
const MAX_PAGES = 20;

async function listPage(path: string, page: number): Promise<Page> {
  const data = await request<TmdbListResponse>(`${path}${path.includes("?") ? "&" : "?"}page=${page}`);
  const titles = (data?.results ?? []).map((item) => mapTitle(item, "movie"));
  const total = Math.min(data?.total_pages ?? 1, MAX_PAGES);
  return { titles, page, hasMore: page < total };
}

/** One page of a genre, sorted. "newest" skips unreleased and unrated films. */
export async function discoverGenre(genreId: number, sort: GenreSort, page = 1): Promise<Page> {
  const order = {
    popular: "sort_by=popularity.desc",
    newest: `sort_by=primary_release_date.desc&primary_release_date.lte=${await today()}&vote_count.gte=10`,
    "top-rated": "sort_by=vote_average.desc&vote_count.gte=300",
  }[sort];
  return listPage(`/discover/movie?with_genres=${genreId}&include_adult=false&${order}`, page);
}

/** Films for a home shelf: one page of a genre, popular first. */
export async function genreShelf(genreId: number): Promise<Title[]> {
  return (await discoverGenre(genreId, "popular")).titles;
}

/** Highly rated films from before 2000, for the classics shelf. */
export async function getClassics(): Promise<Title[]> {
  return (await listPage("/discover/movie?sort_by=vote_average.desc&vote_count.gte=3000&primary_release_date.lte=1999-12-31", 1)).titles;
}

export async function getPopularPage(page = 1): Promise<Page> {
  return listPage("/movie/popular", page);
}

export async function getTopRatedPage(page = 1): Promise<Page> {
  return listPage("/movie/top_rated", page);
}

/** "YYYY-MM-DD" plus some days (pure date maths on the string, not the clock). */
function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Films opening in the next six months, soonest first. Uses discover, not
 * /movie/upcoming: that list is mostly films that have already opened.
 * Release types 2 and 3 are cinema releases, which is what has trailers.
 */
export async function getUpcoming(): Promise<Title[]> {
  const now = await today();
  const path = `/discover/movie?primary_release_date.gte=${addDays(now, 1)}&primary_release_date.lte=${addDays(now, 183)}&with_release_type=2|3&sort_by=popularity.desc&include_adult=false`;
  const [first, second] = await Promise.all([listPage(path, 1), listPage(path, 2)]);
  const seen = new Set<number>();
  return [...first.titles, ...second.titles]
    .filter((title) => title.releaseDate && !seen.has(title.id) && seen.add(title.id))
    .sort((a, b) => (a.releaseDate ?? "").localeCompare(b.releaseDate ?? ""));
}

export async function getNowPlaying(): Promise<Title[]> {
  return (await listPage("/movie/now_playing", 1)).titles;
}

/** "Because you liked …": TMDB's recommendations for one title. */
export async function getRecommendations(title: Pick<Title, "id" | "mediaType">): Promise<Title[]> {
  const endpoint = title.mediaType === "movie" ? "movie" : "tv";
  const data = await request<TmdbListResponse>(`/${endpoint}/${title.id}/recommendations`);
  return (data?.results ?? []).map((item) => mapTitle(item, title.mediaType));
}

/** Attaches each title's best official trailer (one cached request per title). */
export async function withTrailers(titles: Title[]): Promise<TitleWithTrailer[]> {
  return Promise.all(
    titles.map(async (title) => {
      const endpoint = title.mediaType === "movie" ? "movie" : "tv";
      const data = await request<TmdbVideoResponse>(`/${endpoint}/${title.id}/videos`);
      return { title, trailer: getBestTrailer((data?.results ?? []).map(mapVideo)) };
    }),
  );
}

/** Coming soon, with the titles that already have a trailer first. */
export async function getUpcomingWithTrailers(): Promise<TitleWithTrailer[]> {
  const items = await withTrailers((await getUpcoming()).slice(0, 20));
  return [...items.filter((item) => item.trailer), ...items.filter((item) => !item.trailer)];
}

/** The newest official trailers from films now playing and coming soon. */
export async function getTrailerFeed(): Promise<TitleWithTrailer[]> {
  const [upcoming, nowPlaying] = await Promise.all([getUpcoming(), getNowPlaying()]);
  const seen = new Set<number>();
  const titles = [...upcoming.slice(0, 20), ...nowPlaying].filter((title) => !seen.has(title.id) && seen.add(title.id));
  const items = await withTrailers(titles);
  return items
    .filter((item): item is { title: Title; trailer: Trailer } => item.trailer !== null)
    .sort((a, b) => b.trailer.publishedAt.localeCompare(a.trailer.publishedAt))
    .slice(0, 24);
}
