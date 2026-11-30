/**
 * Minimal Title type for the Milestone 1 UI (created by Claude).
 * Codex owns src/types/ from Milestone 2: extend or replace this to match
 * src/lib/tmdb.ts, keeping these field names if possible so the UI keeps working.
 */
export type MediaType = "movie" | "tv";

export type Title = {
  /** TMDB id. Mock data uses 9000+ ids that do not exist on TMDB. */
  id: number;
  mediaType: MediaType;
  /** Movie title or series name. */
  title: string;
  overview: string;
  /** Release (or first air) year; null when unknown. */
  year: number | null;
  genres: string[];
  /** TMDB poster path such as "/abc123.jpg"; null when there is no poster. */
  posterPath: string | null;
  backdropPath: string | null;
  /** TMDB vote average, 0 to 10. */
  voteAverage: number;
};
