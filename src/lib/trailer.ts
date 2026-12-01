import type { Trailer, TmdbVideo } from "@/types/tmdb";

/** Use an official YouTube trailer first, then an official YouTube teaser. */
export function getBestTrailer(videos: TmdbVideo[]): Trailer | null {
  const youtube = videos.filter((video): video is Trailer => video.site === "YouTube");
  return youtube.find((video) => video.official && video.type === "Trailer")
    ?? youtube.find((video) => video.official && video.type === "Teaser")
    ?? null;
}

/** Every official YouTube trailer and teaser, trailers first, newest first within each. */
export function getOfficialTrailers(videos: TmdbVideo[]): Trailer[] {
  const rank = (video: Trailer) => (video.type === "Trailer" ? 0 : 1);
  return videos
    .filter((video): video is Trailer => video.site === "YouTube" && video.official && (video.type === "Trailer" || video.type === "Teaser"))
    .sort((a, b) => rank(a) - rank(b) || b.publishedAt.localeCompare(a.publishedAt));
}
