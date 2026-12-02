import Image from "next/image";
import Link from "next/link";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { Title } from "@/types/title";
import { PlayQueue } from "../player/PlayQueue";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { RowScroller } from "../RowScroller";
import { ShelfHeading } from "./ShelfHeading";

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: "UTC" });
const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const MONTH_LONG = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

type TimelineProps = { id: string; heading: string; description?: string; titles: Title[]; link?: { href: string; label: string }; level?: "h2" | "h3" };

/**
 * Coming soon as a timeline: one line runs along the shelf, each film hangs
 * from its opening date (a big day number, the month under it), and the
 * month's name is written on the line where a new month starts. Titles
 * arrive sorted by date (lib/tmdb-browse.ts, getUpcoming).
 */
export function ComingSoonTimeline({ id, heading, description, titles, link, level }: TimelineProps) {
  const dated = titles.filter((title) => title.releaseDate && /^\d{4}-\d{2}-\d{2}$/.test(title.releaseDate));
  if (dated.length === 0) return null;
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="nk-defer nk-reveal scroll-mt-20">
      <ShelfHeading id={`${id}-heading`} title={heading} description={description} link={link} as={level} />
      <PlayQueue items={dated.map((title) => toPlayItem(title))}>
        <RowScroller label={heading} cols="auto-cols-[78%] sm:auto-cols-[44%] md:auto-cols-[34%] lg:auto-cols-[26%] 2xl:auto-cols-[21%]">
          {dated.map((title, index) => {
            const date = new Date(`${title.releaseDate}T00:00:00Z`);
            const month = MONTH_LONG.format(date);
            const newMonth = index === 0 || month !== MONTH_LONG.format(new Date(`${dated[index - 1].releaseDate}T00:00:00Z`));
            const image = tmdbImageUrl(title.backdropPath ?? title.posterPath, "w780");
            return (
              <li key={title.id} className="relative snap-start pt-9">
                {/* The line, running on into the gap to the next film. */}
                <span aria-hidden="true" className="absolute top-[4.65rem] -right-4 left-0 h-px bg-ink/20" />
                {newMonth && (
                  <span aria-hidden="true" className="absolute top-0 left-0 text-xs font-semibold text-ink-muted">{month}</span>
                )}
                <p className="flex items-end gap-2 pl-5">
                  <span className="font-display text-4xl leading-none font-semibold text-ink tabular-nums">{DAY.format(date)}</span>
                  <span className="pb-1 text-sm font-semibold text-ink-muted">{MONTH.format(date)}</span>
                  <span className="sr-only"> {date.getUTCFullYear()}: opening date</span>
                </p>
                {/* The date's node on the line. */}
                <span aria-hidden="true" className="absolute top-[4.65rem] left-0 size-3 -translate-y-1/2 rounded-full bg-ink ring-4 ring-midnight" />
                <div className="group/cs relative mt-8">
                  <Link href={`/title/${title.id}?type=${title.mediaType}`} className="block">
                    <span className="relative block aspect-video overflow-hidden rounded-xl bg-surface ring-1 ring-ink/8 transition-transform duration-200 ease-(--ease-ui) group-hover/cs:-translate-y-0.5">
                      {image && (
                        <Image src={image} alt="" fill sizes="(max-width: 640px) 76vw, (max-width: 1024px) 40vw, 24vw" className="object-cover transition-transform duration-500 ease-(--ease-ui) group-hover/cs:scale-[1.03]" />
                      )}
                    </span>
                    <span className="mt-3 block truncate font-display text-lg font-semibold text-ink">{title.title}</span>
                    {title.genres.length > 0 && <span className="block truncate text-sm text-ink-muted">{title.genres.slice(0, 2).join(", ")}</span>}
                  </Link>
                  <div className="absolute top-3 right-3">
                    <PlayTrailerButton index={index} variant="icon" />
                  </div>
                </div>
              </li>
            );
          })}
        </RowScroller>
      </PlayQueue>
    </section>
  );
}
