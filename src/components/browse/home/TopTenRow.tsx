import type { Title } from "@/types/title";
import { PlayQueue } from "../player/PlayQueue";
import { toPlayItem } from "../player/types";
import { RowScroller } from "../RowScroller";
import { TitleCard } from "../TitleCard";

/**
 * Top 10 this week: each poster sits against a large outlined number. The
 * numbers are decoration (aria-hidden); the list order already says the rank,
 * and each card's label carries the title.
 */
export function TopTenRow({ titles }: { titles: Title[] }) {
  const top = titles.slice(0, 10);
  if (top.length === 0) return null;
  return (
    <section aria-labelledby="top-ten-heading" className="nk-reveal">
      <h2 id="top-ten-heading" className="gutter font-display text-row-title font-semibold text-ink">
        Top 10 this week
      </h2>
      <p className="gutter mt-1 text-sm text-ink-muted">The ten most-watched films and series on TMDB right now.</p>
      <PlayQueue items={top.map((title) => toPlayItem(title))}>
        <RowScroller label="Top 10 this week" cols="auto-cols-[62%] sm:auto-cols-[40%] md:auto-cols-[30%] lg:auto-cols-[22%] 2xl:auto-cols-[18%]">
          {top.map((title, index) => (
            // Fixed columns (number, poster) so every poster is the same size
            // whatever the digit's width; the number sits at the poster's foot.
            <li key={title.id} className="grid snap-start grid-cols-[2fr_5fr] items-end">
              <span
                aria-hidden="true"
                className="-mr-2 mb-12 text-right font-display text-[clamp(5rem,9vw,8rem)] leading-[0.8] font-bold text-transparent tabular-nums [-webkit-text-stroke:2px_rgb(244_239_230/0.5)]"
              >
                {index + 1}
              </span>
              <div className="min-w-0">
                <TitleCard title={title} index={index} />
              </div>
            </li>
          ))}
        </RowScroller>
      </PlayQueue>
    </section>
  );
}
