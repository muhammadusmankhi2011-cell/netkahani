import "server-only";

import { FEATURED_TITLE, MOCK_ROWS, MOCK_TITLES, TONIGHTS_PICKS, type MockRow } from "@/data/mock-titles";
import type { MediaType, Title } from "@/types/title";
import type { TitleDetails, TmdbVideo } from "@/types/tmdb";
import { BROWSE_GENRES } from "./genres";
import { withFallback } from "./tmdb-fallback";
import { mapTitle, mapVideo } from "./tmdb-mapping";
import type { TmdbListItem, TmdbListResponse, TmdbVideoResponse } from "./tmdb-types";

import { getBestTrailer } from "@/lib/trailer";

export { getBestTrailer };
export { tmdbImageUrl } from "./tmdb-image";

const API_ROOT = "https://api.themoviedb.org/3";
const CACHE_SECONDS = 60 * 60;
let hasWarnedAboutTmdb = false;

// Logs the endpoint and reason once, never the full URL: the URL carries the
// API key (and search queries are the user's own words).
function warnOnce(path: string, reason: string) {
  if (hasWarnedAboutTmdb) return;
  hasWarnedAboutTmdb = true;
  console.warn(`TMDB request failed (${path.split("?")[0]}: ${reason}); NetKahani is showing local fallback titles where possible.`);
}

async function request<T>(path: string): Promise<T | null> {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    warnOnce(path, "TMDB_API_KEY is not set");
    return null;
  }

  try {
    const response = await fetch(`${API_ROOT}${path}${path.includes("?") ? "&" : "?"}api_key=${encodeURIComponent(key)}&language=en-US`, {
      next: { revalidate: CACHE_SECONDS },
    });
    if (!response.ok) {
      warnOnce(path, `HTTP ${response.status}`);
      return null;
    }
    return await response.json() as T;
  } catch (error) {
    warnOnce(path, error instanceof Error ? error.name : "network error");
    return null;
  }
}

function mockRow(id: string): Title[] {
  return MOCK_ROWS.find((row) => row.id === id)?.titles ?? [];
}

async function getList(path: string, mediaType: MediaType, fallback: Title[]): Promise<Title[]> {
  const data = await request<TmdbListResponse>(path);
  return withFallback(data ? (data.results ?? []).map((item) => mapTitle(item, mediaType)) : null, fallback);
}

/** Trending titles across movies and series, falling back to the matching mock row. */
export async function getTrending(): Promise<Title[]> {
  const data = await request<TmdbListResponse>("/trending/all/week");
  const titles = data?.results?.flatMap((item) => {
    const mediaType = item.media_type;
    return mediaType === "movie" || mediaType === "tv" ? [mapTitle(item, mediaType)] : [];
  });
  return withFallback(titles, mockRow("trending"));
}

/** Popular movies used by the home page's New & Popular row. */
export function getPopular(): Promise<Title[]> {
  return getList("/movie/popular", "movie", mockRow("new-and-popular"));
}

/** Highest-rated movies, with a stable mock row when TMDB is unavailable. */
export function getTopRated(): Promise<Title[]> {
  return getList("/movie/top_rated", "movie", mockRow("top-rated"));
}

/** Titles for a TMDB genre id. */
export function getTitlesByGenre(genreId: number, mediaType: MediaType = "movie"): Promise<Title[]> {
  const fallbackId = {
    28: "trending",
    35: "comedy",
    18: "top-rated",
    27: "trending",
    878: "new-and-popular",
    16: "family",
    10751: "family",
  }[genreId] ?? "trending";
  const endpoint = mediaType === "movie" ? "movie" : "tv";
  return getList(`/discover/${endpoint}?with_genres=${genreId}&sort_by=popularity.desc`, mediaType, mockRow(fallbackId));
}

/** Finds a title and its trailer metadata. Mock IDs can still resolve from the static seed data. */
export async function getTitleDetails(id: number, mediaType: MediaType): Promise<TitleDetails | null> {
  const endpoint = mediaType === "movie" ? "movie" : "tv";
  const data = await request<TmdbListItem>(`/${endpoint}/${id}?append_to_response=credits,videos`);
  if (!data) {
    const mock = MOCK_TITLES.find((title) => title.id === id && title.mediaType === mediaType);
    return mock ? { ...mock, runtime: null, cast: [], videos: [] } : null;
  }

  return {
    ...mapTitle(data, mediaType),
    runtime: data.runtime ?? data.episode_run_time?.[0] ?? null,
    cast: (data.credits?.cast ?? []).slice(0, 10).map((person) => person.name),
    videos: (data.videos?.results ?? []).map(mapVideo),
  };
}

/** Fetches official-trailer candidates for a single title. */
export async function getVideos(id: number, mediaType: MediaType): Promise<TmdbVideo[]> {
  const endpoint = mediaType === "movie" ? "movie" : "tv";
  const data = await request<TmdbVideoResponse>(`/${endpoint}/${id}/videos`);
  return withFallback(data?.results?.map(mapVideo), []);
}

/** Searches movies and series together; an unavailable API searches the mock titles. */
export async function searchTitles(query: string): Promise<Title[]> {
  if (!query.trim()) return [];
  const data = await request<TmdbListResponse>(`/search/multi?query=${encodeURIComponent(query.trim())}&include_adult=false`);
  if (!data) {
    const normalizedQuery = query.trim().toLowerCase();
    return MOCK_TITLES.filter((title) =>
      `${title.title} ${title.overview} ${title.genres.join(" ")}`.toLowerCase().includes(normalizedQuery),
    );
  }
  return (data.results ?? []).flatMap((item) => {
    const mediaType = item.media_type;
    return mediaType === "movie" || mediaType === "tv" ? [mapTitle(item, mediaType)] : [];
  });
}

/** Same title shape as FEATURED_TITLE in mock-titles.ts. */
export async function getFeaturedTitle(): Promise<Title> {
  const data = await request<TmdbListResponse>("/trending/all/week");
  const item = data?.results?.find((result) => result.media_type === "movie" || result.media_type === "tv");
  if (!item || !item.media_type || item.media_type === "person") return FEATURED_TITLE;
  return mapTitle(item, item.media_type);
}

/** Five featured titles for Tonight's picks, with the exact mock selection as fallback. */
export async function getTonightsPicks(): Promise<Title[]> {
  const data = await request<TmdbListResponse>("/trending/all/week");
  const titles = data?.results?.flatMap((item) => {
    const mediaType = item.media_type;
    return mediaType === "movie" || mediaType === "tv" ? [mapTitle(item, mediaType)] : [];
  }).slice(0, TONIGHTS_PICKS.length);
  return withFallback(titles, TONIGHTS_PICKS);
}

/** Same row shape as MOCK_ROWS so the home view can swap data imports directly. */
export async function getHomeRows(): Promise<MockRow[]> {
  const [trending, popular, topRated, ...genres] = await Promise.all([
    getTrending(), getPopular(), getTopRated(), ...BROWSE_GENRES.map((genre) => getTitlesByGenre(genre.id)),
  ]);
  return [
    { id: "trending", heading: "Trending now", titles: trending },
    { id: "new-and-popular", heading: "New & Popular", titles: popular },
    { id: "top-rated", heading: "Top rated", titles: topRated },
    ...BROWSE_GENRES.map((genre, index) => ({ id: genre.slug, heading: genre.label, titles: genres[index] ?? [] })),
  ];
}

/** Matches both static mock exports, ready for a single home-page data call. */
export async function getHomeData(): Promise<{
  featuredTitle: Title;
  featuredTrailer: ReturnType<typeof getBestTrailer>;
  tonightsPicks: Title[];
  rows: MockRow[];
}> {
  const [featuredTitle, tonightsPicks, rows] = await Promise.all([
    getFeaturedTitle(), getTonightsPicks(), getHomeRows(),
  ]);
  const featuredTrailer = getBestTrailer(await getVideos(featuredTitle.id, featuredTitle.mediaType));
  return { featuredTitle, featuredTrailer, tonightsPicks, rows };
}

/** Looks up a detail page when a direct `/title/[id]` URL has no media type query. */
export async function getTitleDetailsById(id: number, mediaType?: MediaType): Promise<TitleDetails | null> {
  if (mediaType) return getTitleDetails(id, mediaType);

  const mock = MOCK_TITLES.find((title) => title.id === id);
  if (mock) return { ...mock, runtime: null, cast: [], videos: [] };

  const [movie, tv] = await Promise.all([getTitleDetails(id, "movie"), getTitleDetails(id, "tv")]);
  return movie ?? tv;
}
