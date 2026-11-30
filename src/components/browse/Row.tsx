import type { Title } from "@/types/title";
import { PlayQueue } from "./player/PlayQueue";
import { toPlayItem } from "./player/types";
import { RowScroller } from "./RowScroller";
import { TitleCard } from "./TitleCard";

type RowProps = {
  /** Used as the section's anchor (e.g. /#new-and-popular). */
  id: string;
  heading: string;
  titles: Title[];
};

/**
 * A titled, sideways-scrolling row of posters. Kept plain on purpose:
 * rows are the fast, utilitarian part of the page (CLAUDE.md theme rules).
 */
export function Row({ id, heading, titles }: RowProps) {
  // Empty rows are left out entirely rather than shown as a gap.
  if (titles.length === 0) return null;
  const headingId = `${id}-heading`;

  return (
    // scroll-mt keeps an anchored row clear of the fixed navbar.
    <section id={id} aria-labelledby={headingId} className="scroll-mt-20">
      <h2 id={headingId} className="gutter font-display text-row-title font-semibold text-ink">
        {heading}
      </h2>
      <PlayQueue items={titles.map((title) => toPlayItem(title))}>
        <RowScroller label={heading}>
          {titles.map((title, index) => (
            <li key={title.id} className="snap-start">
              <TitleCard title={title} index={index} />
            </li>
          ))}
        </RowScroller>
      </PlayQueue>
    </section>
  );
}
