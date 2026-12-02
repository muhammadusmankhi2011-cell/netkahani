/**
 * The Trailers page filters. A plain module (not "use client") so the server
 * page and the link bar can both read it.
 */
export const TRAILER_FILTERS = [
  { value: "newest", label: "All new" },
  { value: "upcoming", label: "Upcoming" },
  { value: "now-playing", label: "Now playing" },
  { value: "popular", label: "Popular" },
] as const;

export type TrailerFilter = (typeof TRAILER_FILTERS)[number]["value"];

export function parseTrailerFilter(value: string | string[] | undefined): TrailerFilter {
  const filter = Array.isArray(value) ? value[0] : value;
  return TRAILER_FILTERS.some((item) => item.value === filter) ? (filter as TrailerFilter) : "newest";
}

export const filterHref = (value: TrailerFilter) => (value === "newest" ? "/trailers" : `/trailers?filter=${value}`);
