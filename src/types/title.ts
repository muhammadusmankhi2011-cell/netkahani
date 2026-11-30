/** One film or series as the UI uses it, mapped from TMDB in src/lib/tmdb-mapping.ts. */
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
  /** Full release (or first air) date, "YYYY-MM-DD"; used by Coming soon. */
  releaseDate?: string | null;
  genres: string[];
  /** TMDB poster path such as "/abc123.jpg"; null when there is no poster. */
  posterPath: string | null;
  backdropPath: string | null;
  /** TMDB vote average, 0 to 10. */
  voteAverage: number;
};
