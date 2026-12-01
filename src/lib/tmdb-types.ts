import type { TmdbVideo } from "@/types/tmdb";

export type TmdbListItem = {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  runtime?: number | null;
  episode_run_time?: number[];
  media_type?: "movie" | "tv" | "person";
  tagline?: string | null;
  credits?: { cast?: { name: string; character?: string | null; profile_path?: string | null }[] };
  recommendations?: { results?: TmdbListItem[] };
  videos?: { results?: TmdbVideoResponseItem[] };
};

export type TmdbListResponse = { results?: TmdbListItem[]; page?: number; total_pages?: number };
export type TmdbVideoResponseItem = Omit<TmdbVideo, "publishedAt"> & { published_at: string };
export type TmdbVideoResponse = { results?: TmdbVideoResponseItem[] };
