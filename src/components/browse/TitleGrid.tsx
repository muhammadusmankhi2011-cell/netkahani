import type { Title } from "@/types/title";
import { TitleCard } from "./TitleCard";

/** A responsive result grid that keeps the familiar row-card treatment. */
export function TitleGrid({ titles }: { titles: Title[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {titles.map((title) => (
        <li key={`${title.mediaType}-${title.id}`}>
          <TitleCard title={title} />
        </li>
      ))}
    </ul>
  );
}
