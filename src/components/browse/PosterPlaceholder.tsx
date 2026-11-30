import type { Title } from "@/types/title";

// Four quiet grounds built from the brand tokens. A title always gets the
// same one (picked from its id), so the page looks identical on every load
// and neighbouring cards rarely match.
const GROUNDS = [
  "bg-linear-to-br from-maroon via-[#3a1230] to-midnight",
  "bg-linear-to-br from-surface via-[#1d2546] to-midnight",
  "bg-linear-to-br from-[#2a1a3f] via-surface to-midnight",
  "bg-linear-to-br from-[#4a2a22] via-[#24182a] to-midnight",
] as const;

const KIND_LABEL = { movie: "Film", tv: "Series" } as const;

/**
 * Stand-in poster for titles without artwork (all mock data in Milestone 1,
 * and any TMDB title with no poster later). Typeset like a poster: kind at
 * the top, the title large at the bottom.
 */
export function PosterPlaceholder({ title }: { title: Title }) {
  return (
    // Title first in the DOM so screen readers announce it before the details;
    // flex-col-reverse puts it back at the bottom visually.
    <div className={`flex size-full flex-col-reverse justify-between px-[11%] py-[12%] ${GROUNDS[title.id % GROUNDS.length]}`}>
      <span className="line-clamp-4 font-display text-lg leading-tight font-semibold text-balance break-words text-ink sm:text-xl">
        {title.title}
      </span>
      <span className="text-xs font-medium text-ink-muted">
        {KIND_LABEL[title.mediaType]}
        {title.year !== null && `, ${title.year}`}
      </span>
    </div>
  );
}
