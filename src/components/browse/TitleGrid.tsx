import type { Title } from "@/types/title";
import { PlayQueue } from "./player/PlayQueue";
import { toPlayItem } from "./player/types";
import { TitleCard } from "./TitleCard";

/** The one poster grid: used by genre pages, New & Popular and search. */
export const TITLE_GRID = "grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6";

/** A responsive result grid using the row cards; Play steps through the whole grid. */
export function TitleGrid({ titles, badge }: { titles: Title[]; badge?: "rating" }) {
  return (
    <PlayQueue items={titles.map((title) => toPlayItem(title))}>
      <ul className={TITLE_GRID}>
        {titles.map((title, index) => (
          <li key={`${title.mediaType}-${title.id}`}>
            <TitleCard title={title} index={index} badge={badge} morph />
          </li>
        ))}
      </ul>
    </PlayQueue>
  );
}

/** One skeleton card: the poster and the two caption lines, so nothing shifts when cards arrive. */
export function CardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="nk-skeleton aspect-2/3 rounded-xl" />
      <div className="nk-skeleton mt-2.5 h-4 w-4/5 rounded" />
      <div className="nk-skeleton mt-1.5 h-3 w-2/5 rounded" />
    </div>
  );
}

/** A loading grid in the same columns as TitleGrid. */
export function TitleGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className={TITLE_GRID} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => <CardSkeleton key={i} />)}
    </div>
  );
}
