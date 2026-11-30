/** "2026-12-18" → "18 Dec 2026". UTC, so the date never shifts a day by time zone. */
export function formatReleaseDate(date: string | null | undefined): string | null {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

/** TMDB's 0-10 average as "7.8", or null for titles nobody has rated yet. */
export function formatRating(voteAverage: number): string | null {
  return voteAverage > 0 ? voteAverage.toFixed(1) : null;
}
