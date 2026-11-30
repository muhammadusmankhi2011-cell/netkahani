import type { Title } from "@/types/title";
import { PlayQueue } from "./player/PlayQueue";
import { toPlayItem } from "./player/types";
import { RowScroller } from "./RowScroller";
import { TitleCard } from "./TitleCard";

type RowProps = {
  /** Used as the section's anchor (e.g. /#new-and-popular). */
  id: string;
  heading: string;
  /** One short line under the heading. */
  description?: string;
  titles: Title[];
  /** "rating": rating badges on the posters (top-rated shelves). */
  badge?: "rating";
};

/**
 * A titled, sideways-scrolling row of posters. Kept plain on purpose:
 * rows are the fast, utilitarian part of the page (CLAUDE.md theme rules).
 */
export function Row({ id, heading, description, titles, badge }: RowProps) {
  // Empty rows are left out entirely rather than shown as a gap.
  if (titles.length === 0) return null;
  const headingId = `${id}-heading`;

  return (
    // scroll-mt keeps an anchored row clear of the fixed navbar.
    <section id={id} aria-labelledby={headingId} className="nk-reveal scroll-mt-20">
      <h2 id={headingId} className="gutter font-display text-row-title font-semibold text-ink">
        {heading}
      </h2>
      {description && <p className="gutter mt-1 max-w-2xl text-sm text-pretty text-ink-muted">{description}</p>}
      <PlayQueue items={titles.map((title) => toPlayItem(title))}>
        <RowScroller label={heading}>
          {titles.map((title, index) => (
            <li key={title.id} className="snap-start">
              <TitleCard title={title} index={index} badge={badge} />
            </li>
          ))}
        </RowScroller>
      </PlayQueue>
    </section>
  );
}
