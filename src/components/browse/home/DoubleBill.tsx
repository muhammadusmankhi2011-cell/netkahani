import Link from "next/link";
import { formatRating } from "@/lib/format";
import type { Title } from "@/types/title";
import { FactList } from "../FactList";
import { PlayQueue } from "../player/PlayQueue";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { TitlePoster } from "../TitlePoster";

type Bill = { id: string; heading: string; href: string; titles: Title[] };

/**
 * A double bill, like the board outside a night-show cinema: two genres
 * side by side, each a ranked list of five with a small poster, the facts
 * and the trailer one press away. Stacks on phones.
 */
export function DoubleBill({ id, bills }: { id: string; bills: Bill[] }) {
  const shown = bills.filter((bill) => bill.titles.length > 0);
  if (shown.length === 0) return null;
  return (
    <div id={id} className="nk-reveal gutter grid scroll-mt-20 gap-10 md:grid-cols-2 md:gap-8 lg:gap-14">
      {shown.map((bill) => {
        const titles = bill.titles.slice(0, 5);
        return (
          <section key={bill.id} aria-labelledby={`${bill.id}-heading`} className="min-w-0">
            <div className="flex items-end justify-between gap-4 border-b border-ink/15 pb-3">
              <h3 id={`${bill.id}-heading`} className="font-display text-row-title font-semibold text-ink">{bill.heading}</h3>
              <Link href={bill.href} className="nk-link inline-flex min-h-11 items-center text-sm font-semibold text-ink/90 hover:text-ink">
                See all
                <span className="sr-only"> {bill.heading.toLowerCase()}</span>
              </Link>
            </div>
            <PlayQueue items={titles.map((title) => toPlayItem(title))}>
              <ol>
                {titles.map((title, index) => (
                  <BillItem key={title.id} title={title} index={index} />
                ))}
              </ol>
            </PlayQueue>
          </section>
        );
      })}
    </div>
  );
}

function BillItem({ title, index }: { title: Title; index: number }) {
  const rating = formatRating(title.voteAverage);
  return (
    <li className="group/bill relative isolate grid grid-cols-[2.25rem_4rem_1fr_auto] items-center gap-4 border-b border-ink/8 py-3 sm:grid-cols-[2.5rem_4.5rem_1fr_auto]">
      <span aria-hidden="true" className="font-display text-3xl font-semibold text-ink tabular-nums opacity-50 transition-opacity duration-200 ease-(--ease-ui) group-hover/bill:opacity-80">
        {index + 1}
      </span>
      <span aria-hidden="true" className="relative aspect-2/3 overflow-hidden rounded-md bg-surface ring-1 ring-ink/10">
        <TitlePoster title={title} alt="" sizes="72px" />
      </span>
      <div className="min-w-0">
        {/* The whole row is the link (stretched), the Play button sits above it. */}
        <Link href={`/title/${title.id}?type=${title.mediaType}`} className="font-display text-lg font-semibold text-ink after:absolute after:inset-0 after:rounded-lg">
          <span className="line-clamp-1">{title.title}</span>
        </Link>
        <FactList className="mt-1" facts={[title.year, rating ? `★ ${rating}` : null, title.genres[0]]} />
      </div>
      <div className="relative z-10">
        <PlayTrailerButton index={index} variant="icon" />
      </div>
      {/* Row highlight on hover (opacity only). */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-[-0.75rem] inset-y-0 -z-10 rounded-xl bg-ink/5 opacity-0 transition-opacity duration-200 ease-(--ease-ui) group-hover/bill:opacity-100" />
    </li>
  );
}
