import type { Title } from "@/types/title";
import { PlayQueue } from "../player/PlayQueue";
import { toPlayItem } from "../player/types";
import { RowScroller } from "../RowScroller";
import { TitleCard } from "../TitleCard";
import { ShelfHeading } from "./ShelfHeading";

type TopTenRowProps = { id: string; heading: string; description?: string; titles: Title[]; level?: "h2" | "h3" };

/**
 * A ranked shelf: each poster stands in front of a huge outlined numeral,
 * like a hand-painted ranking board. The numerals are decoration
 * (aria-hidden): the list order already says the rank, and each card's
 * label carries the title. The numeral lights up behind the hovered card.
 */
export function TopTenRow({ id, heading, description, titles, level }: TopTenRowProps) {
  const top = titles.slice(0, 10);
  if (top.length === 0) return null;
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="nk-defer nk-reveal scroll-mt-20">
      <ShelfHeading id={`${id}-heading`} title={heading} description={description} as={level} />
      <PlayQueue items={top.map((title) => toPlayItem(title))}>
        <RowScroller label={heading} cols="auto-cols-[74%] sm:auto-cols-[46%] md:auto-cols-[34%] lg:auto-cols-[25%] 2xl:auto-cols-[20%]">
          {top.map((title, index) => (
            // Fixed columns (numeral, poster) so every poster is the same size
            // whatever the digit's width; the numeral stands at the poster's foot.
            <li key={title.id} className="group/rank grid snap-start grid-cols-[5fr_6fr] items-end">
              <span
                aria-hidden="true"
                className="relative z-0 -mr-6 mb-14 text-right font-display text-[clamp(7rem,13vw,12rem)] leading-[0.75] font-bold tracking-[-0.06em] text-transparent tabular-nums [-webkit-text-stroke:2px_rgb(244_239_230/0.42)]"
              >
                {index + 1}
                {/* The lit copy of the numeral fades in on hover (opacity only). */}
                <span className="absolute inset-0 text-ink/12 opacity-0 transition-opacity duration-300 ease-(--ease-ui) [-webkit-text-stroke:2px_rgb(244_239_230/0.8)] group-hover/rank:opacity-100 group-focus-within/rank:opacity-100">
                  {index + 1}
                </span>
              </span>
              <div className="relative z-10 min-w-0">
                <TitleCard title={title} index={index} />
              </div>
            </li>
          ))}
        </RowScroller>
      </PlayQueue>
    </section>
  );
}
