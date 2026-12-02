import type { Title } from "@/types/title";
import { PlayQueue } from "./player/PlayQueue";
import { toPlayItem } from "./player/types";
import { RowScroller } from "./RowScroller";
import { TitleCard } from "./TitleCard";
import { ShelfHeading } from "./home/ShelfHeading";

type RowProps = {
  /** Used as the section's anchor (e.g. /#new-and-popular). */
  id: string;
  heading: string;
  /** One short line under the heading. */
  description?: string;
  titles: Title[];
  /** "rating": rating badges on the posters (top-rated shelves). */
  badge?: "rating";
  /** Optional "see all" link beside the heading. */
  link?: { href: string; label: string };
  /** h3 when the row sits inside a home page chapter (under its h2). */
  level?: "h2" | "h3";
};

/**
 * A titled, sideways-scrolling row of posters. Kept plain on purpose:
 * rows are the fast, utilitarian part of the page (CLAUDE.md theme rules).
 */
export function Row({ id, heading, description, titles, badge, link, level }: RowProps) {
  // Empty rows are left out entirely rather than shown as a gap.
  if (titles.length === 0) return null;
  const headingId = `${id}-heading`;

  return (
    // scroll-mt keeps an anchored row clear of the fixed navbar.
    <section id={id} aria-labelledby={headingId} className="nk-defer nk-reveal scroll-mt-20">
      <ShelfHeading id={headingId} title={heading} description={description} link={link} as={level} />
      <RowList label={heading} titles={titles} badge={badge} />
    </section>
  );
}

/** Just the scrolling posters (no heading), for places that title the shelf themselves (tabs). */
export function RowList({ label, titles, badge }: { label: string; titles: Title[]; badge?: "rating" }) {
  return (
    <PlayQueue items={titles.map((title) => toPlayItem(title))}>
      <RowScroller label={label}>
        {titles.map((title, index) => (
          <li key={title.id} className="snap-start">
            <TitleCard title={title} index={index} badge={badge} />
          </li>
        ))}
      </RowScroller>
    </PlayQueue>
  );
}
