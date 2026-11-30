import type { Trailer, TmdbVideo } from "@/types/tmdb";

/** Use an official YouTube trailer first, then an official YouTube teaser. */
export function getBestTrailer(videos: TmdbVideo[]): Trailer | null {
  const youtube = videos.filter((video): video is Trailer => video.site === "YouTube");
  return youtube.find((video) => video.official && video.type === "Trailer")
    ?? youtube.find((video) => video.official && video.type === "Teaser")
    ?? null;
}
