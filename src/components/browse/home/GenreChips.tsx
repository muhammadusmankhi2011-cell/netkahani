import Link from "next/link";
import { GENRES } from "@/lib/genres";

/** Every genre as a chip: one tap to its page. Scrolls sideways on phones. */
export function GenreChips() {
  return (
    <nav aria-labelledby="mood-heading" className="nk-reveal">
      <h2 id="mood-heading" className="gutter font-display text-row-title font-semibold text-ink">Pick a mood</h2>
      <ul className="gutter scrollbar-none mt-3 flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible">
        {GENRES.map((genre) => (
          <li key={genre.slug} className="shrink-0">
            <Link
              href={`/genres/${genre.slug}`}
              className="inline-flex min-h-11 items-center rounded-full border border-ink/20 bg-surface/60 px-4 text-sm text-ink/90 transition-[border-color,background-color] duration-200 ease-(--ease-out-soft) hover:border-ink/50 hover:bg-surface"
            >
              {genre.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
