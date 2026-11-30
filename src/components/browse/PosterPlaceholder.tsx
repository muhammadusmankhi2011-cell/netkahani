import type { Title } from "@/types/title";
import { PickArt } from "./picks/PickArt";

const KIND_LABEL = { movie: "Film", tv: "Series" } as const;

/**
 * Stand-in poster for titles without artwork (all mock data in Milestone 1,
 * and any TMDB title with no poster later). The same illustrated cinema screen
 * as the Tonight's picks cards, so the page speaks one visual language, with
 * a scrim under the type so the title always reads. The palette comes from
 * the id, so neighbouring cards rarely match and the page is stable.
 */
export function PosterPlaceholder({ title }: { title: Title }) {
  return (
    <div className="relative size-full">
      <PickArt variant={title.id} />
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-midnight/95 via-midnight/30 via-45% to-midnight/40" />
      {/* Title first in the DOM so screen readers announce it before the
          details; flex-col-reverse puts it back at the bottom visually.
          Insets are % of the card so they clear the hover frame's corners. */}
      <div className="relative flex size-full flex-col-reverse justify-between px-[11%] py-[12%]">
        <span className="line-clamp-4 font-display text-lg leading-tight font-semibold text-balance break-words text-ink sm:text-xl">
          {title.title}
        </span>
        <span className="text-xs font-medium text-ink/80">
          {KIND_LABEL[title.mediaType]}
          {title.year !== null && `, ${title.year}`}
        </span>
      </div>
    </div>
  );
}
