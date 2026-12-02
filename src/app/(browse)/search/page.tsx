import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader } from "@/components/browse/PageHeader";
import { SearchField, SearchProvider, SearchResults } from "@/components/browse/SearchShell";
import { TitleGrid, TitleGridSkeleton } from "@/components/browse/TitleGrid";
import { GENRES } from "@/lib/genres";
import { getTrending, searchTitles } from "@/lib/tmdb";

export const metadata: Metadata = {
  title: "Search",
  description: "Search films and series and watch their official trailers.",
};

type SearchPageProps = { searchParams: Promise<{ q?: string | string[] }> };

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <SearchProvider>
      <Suspense fallback={<SearchPageBody query="" />}>
        <SearchWithQuery searchParams={searchParams} />
      </Suspense>
    </SearchProvider>
  );
}

async function SearchWithQuery({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = (Array.isArray(params.q) ? params.q[0] : params.q)?.trim() ?? "";
  return <SearchPageBody query={query} />;
}

function SearchPageBody({ query }: { query: string }) {
  return (
    <>
      <PageHeader scene="chai-dhaba" size="short" title="Search every trailer" description="Any film or series on TMDB. Results appear as you type.">
        <SearchField initialQuery={query} />
      </PageHeader>
      <section aria-label="Results" className="gutter mx-auto max-w-[1600px] pt-6">
        <SearchResults>
          <Suspense key={query} fallback={<TitleGridSkeleton />}>
            {query ? <Results query={query} /> : <Suggestions heading="Popular right now" />}
          </Suspense>
        </SearchResults>
      </section>
    </>
  );
}

async function Results({ query }: { query: string }) {
  const titles = await searchTitles(query);
  if (titles.length === 0) {
    return (
      <div>
        <h2 className="font-display text-row-title font-semibold text-ink">Nothing matched “{query}”</h2>
        <p className="mt-2 max-w-xl text-ink-muted">Check the spelling or try fewer words. Or pick a mood instead:</p>
        <MoodChips />
        <div className="mt-(--space-block)">
          <Suggestions heading="Or start with what’s popular" />
        </div>
      </div>
    );
  }
  return (
    <div>
      <h2 className="font-display text-row-title font-semibold text-ink">
        {titles.length} {titles.length === 1 ? "result" : "results"} for “{query}”
      </h2>
      <div className="mt-6"><TitleGrid titles={titles} /></div>
    </div>
  );
}

/** What to show before anyone types: this week's trending titles, and the moods. */
async function Suggestions({ heading }: { heading: string }) {
  const trending = (await getTrending()).slice(0, 12);
  return (
    <div>
      <h2 className="font-display text-row-title font-semibold text-ink">{heading}</h2>
      {heading === "Popular right now" && <MoodChips />}
      <div className="mt-8"><TitleGrid titles={trending} /></div>
    </div>
  );
}

function MoodChips() {
  return (
    <nav aria-label="Browse a genre instead" className="mt-4">
      <ul className="flex flex-wrap gap-2">
        {GENRES.map((genre) => (
          <li key={genre.slug}>
            <Link href={`/genres/${genre.slug}`} className="nk-plaque">{genre.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
