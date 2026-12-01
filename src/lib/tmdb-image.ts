/** Builds a public TMDB image URL from the path returned by the API. */
export function tmdbImageUrl(
  path: string | null,
  size: "w185" | "w300" | "w342" | "w500" | "w780" | "w1280" | "original" = "w500",
): string | null {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}
