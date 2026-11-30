import type { Title } from "@/types/title";
import { PlayQueue } from "./player/PlayQueue";
import { toPlayItem } from "./player/types";
import { TitleCard } from "./TitleCard";

/** A responsive result grid using the row cards; Play steps through the whole grid. */
export function TitleGrid({ titles, badge }: { titles: Title[]; badge?: "rating" }) {
  return (
    <PlayQueue items={titles.map((title) => toPlayItem(title))}>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {titles.map((title, index) => (
          <li key={`${title.mediaType}-${title.id}`}>
            <TitleCard title={title} index={index} badge={badge} />
          </li>
        ))}
      </ul>
    </PlayQueue>
  );
}
