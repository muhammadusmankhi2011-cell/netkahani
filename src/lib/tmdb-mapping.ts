import type { MediaType, Title } from "@/types/title";
import type { TmdbVideo } from "@/types/tmdb";
import type { TmdbListItem, TmdbVideoResponseItem } from "./tmdb-types";

const MOVIE_GENRES: Record<number, string> = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
  99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
  27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance", 878: "Sci-Fi",
  10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western",
};

const TV_GENRES: Record<number, string> = {
  10759: "Action", 16: "Animation", 35: "Comedy", 80: "Crime", 99: "Documentary",
  18: "Drama", 10751: "Family", 10762: "Family", 9648: "Mystery", 10763: "News",
  10764: "Reality", 10765: "Sci-Fi", 10766: "Drama", 10767: "Talk", 10768: "War",
  37: "Western",
};

function yearFromDate(date: string | undefined): number | null {
  const match = date?.match(/^(\d{4})/);
  return match ? Number(match[1]) : null;
}

export function mapTitle(item: TmdbListItem, mediaType: MediaType): Title {
  const genres = item.genres?.map((genre) => genre.name)
    ?? (item.genre_ids ?? []).map((id) => (mediaType === "movie" ? MOVIE_GENRES : TV_GENRES)[id]).filter((name): name is string => Boolean(name));

  return {
    id: item.id,
    mediaType,
    title: item.title ?? item.name ?? "Untitled",
    overview: item.overview ?? "",
    year: yearFromDate(mediaType === "movie" ? item.release_date : item.first_air_date),
    releaseDate: (mediaType === "movie" ? item.release_date : item.first_air_date) || null,
    genres,
    posterPath: item.poster_path ?? null,
    backdropPath: item.backdrop_path ?? null,
    voteAverage: item.vote_average ?? 0,
  };
}

export function mapVideo(video: TmdbVideoResponseItem): TmdbVideo {
  const { published_at: publishedAt, ...rest } = video;
  return { ...rest, publishedAt };
}
