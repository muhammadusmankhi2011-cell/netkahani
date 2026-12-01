import Image from "next/image";
import Link from "next/link";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { TitleWithTrailer } from "@/lib/tmdb-browse";
import { PlayTrailerButton } from "./player/PlayTrailerButton";
import { toPlayItem } from "./player/types";

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: "UTC" });
const MONTH_SHORT = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });

/**
 * Coming soon, grouped by the month each film opens, soonest first. Each
 * card carries its opening day as a big numeral on the still, the story
 * and the trailer right there. Films without a date go last.
 */
export function UpcomingList({ items }: { items: TitleWithTrailer[] }) {
  if (items.length === 0) return <p className="text-ink-muted">No upcoming releases are listed right now. Check back soon.</p>;
  const sorted = [...items].sort((a, b) => (a.title.releaseDate ?? "9").localeCompare(b.title.releaseDate ?? "9"));
  const queue = sorted.map(({ title, trailer }) => toPlayItem(title, trailer));
  const months = new Map<string, number[]>();
  sorted.forEach(({ title }, index) => {
    const key = title.releaseDate ? MONTH.format(new Date(`${title.releaseDate}T00:00:00Z`)) : "Date to be announced";
    months.set(key, [...(months.get(key) ?? []), index]);
  });

  return (
    <div className="flex flex-col gap-(--space-block)">
      {[...months].map(([month, indexes]) => (
        <section key={month} aria-label={month}>
          <h2 className="flex items-center gap-4 font-display text-row-title font-semibold text-ink">
            {month}
            <span aria-hidden="true" className="h-px flex-1 bg-ink/15" />
          </h2>
          <ul className="mt-5 grid gap-x-4 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
            {indexes.map((index) => {
              const { title } = sorted[index];
              const backdrop = tmdbImageUrl(title.backdropPath ?? title.posterPath, "w780");
              const date = title.releaseDate ? new Date(`${title.releaseDate}T00:00:00Z`) : null;
              return (
                <li key={title.id} className="group/up flex flex-col">
                  <Link href={`/title/${title.id}?type=${title.mediaType}`} className="relative block aspect-video overflow-hidden rounded-xl bg-surface ring-1 ring-ink/8 transition-transform duration-200 ease-(--ease-ui) group-hover/up:-translate-y-0.5">
                    {backdrop && <Image src={backdrop} alt="" fill sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 30vw" className="object-cover transition-transform duration-500 ease-(--ease-ui) group-hover/up:scale-[1.03]" />}
                    <span aria-hidden="true" className="absolute inset-0 bg-linear-to-tr from-midnight/85 via-midnight/10 to-transparent" />
                    {date && (
                      <span className="absolute bottom-3 left-4 flex items-end gap-1.5 text-ink">
                        <span className="font-display text-4xl leading-none font-semibold tabular-nums">{DAY.format(date)}</span>
                        <span className="pb-0.5 text-sm font-semibold">{MONTH_SHORT.format(date)}</span>
                      </span>
                    )}
                    <span className="sr-only">{title.title}{date ? `, opens ${DAY.format(date)} ${MONTH.format(date)}` : ""}</span>
                  </Link>
                  <h3 className="mt-3 font-display text-xl font-semibold text-ink">{title.title}</h3>
                  {title.genres.length > 0 && <p className="text-sm text-ink-muted">{title.genres.slice(0, 3).join(", ")}</p>}
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-pretty text-ink/80">{title.overview || "No synopsis yet."}</p>
                  <div className="mt-4">
                    <PlayTrailerButton queue={queue} index={index} variant="secondary" unavailableClassName="text-sm text-ink-muted" />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
