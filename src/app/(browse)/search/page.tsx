import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { SearchShell } from "@/components/browse/SearchShell";
import { TitleGrid } from "@/components/browse/TitleGrid";
import { GENRES } from "@/lib/genres";
import { searchTitles } from "@/lib/tmdb";

export const metadata: Metadata = {
  title: "Search",
  description: "Search films and series and watch their official trailers.",
};

type SearchPageProps = { searchParams: Promise<{ q?: string | string[] }> };

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <section className="gutter mx-auto max-w-7xl pt-28 pb-20 sm:pt-32">
      <h1 className="font-display text-hero font-semibold text-balance text-ink">Search trailers</h1>
      <Suspense fallback={<SearchShell initialQuery="">{null}</SearchShell>}>
        <SearchWithResults searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function SearchWithResults({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = (Array.isArray(params.q) ? params.q[0] : params.q)?.trim() ?? "";
  const titles = query ? await searchTitles(query) : [];

  return (
    <SearchShell initialQuery={query}>
      {!query ? (
        <EmptyState />
      ) : titles.length > 0 ? (
        <div className="mt-10">
          <h2 className="font-display text-row-title font-semibold text-ink">
            {titles.length} {titles.length === 1 ? "result" : "results"} for “{query}”
          </h2>
          <div className="mt-6"><TitleGrid titles={titles} /></div>
        </div>
      ) : (
        <div className="mt-10">
          <h2 className="font-display text-row-title font-semibold text-ink">No titles matched “{query}”</h2>
          <p className="mt-2 text-ink-muted">Check the spelling, try fewer words, or browse a genre instead.</p>
          <GenreShortcuts />
        </div>
      )}
    </SearchShell>
  );
}

function EmptyState() {
  return (
    <div className="mt-10">
      <p className="text-ink-muted">Start typing a film or series name. Results appear as you type.</p>
      <GenreShortcuts />
    </div>
  );
}

function GenreShortcuts() {
  return (
    <nav aria-label="Browse a genre instead" className="mt-6">
      <ul className="flex flex-wrap gap-2">
        {GENRES.slice(0, 10).map((genre) => (
          <li key={genre.slug}>
            <Link href={`/genres/${genre.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-ink/20 px-4 text-sm text-ink/85 transition-colors duration-200 hover:border-ink/50">
              {genre.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
