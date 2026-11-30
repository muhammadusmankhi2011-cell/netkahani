import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchIcon } from "lucide-react";
import { TitleGrid } from "@/components/browse/TitleGrid";
import { Button } from "@/components/ui/button";
import { searchTitles } from "@/lib/tmdb";

type SearchPageProps = { searchParams: Promise<{ q?: string | string[] }> };

export const metadata: Metadata = {
  title: "Search",
  description: "Search films and series and watch their official trailers.",
};

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <section className="gutter mx-auto max-w-6xl pt-28 pb-20 sm:pt-32">
      <h1 className="font-display text-hero font-semibold text-balance text-ink">Search trailers</h1>
      <Suspense fallback={<SearchForm />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function SearchResults({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const rawQuery = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = rawQuery?.trim() ?? "";
  const titles = query ? await searchTitles(query) : [];

  return (
    <>
      <SearchForm query={query} />
      {query && (
        <div className="mt-10">
          <h2 className="font-display text-row-title font-semibold text-ink">Results for “{query}”</h2>
          {titles.length > 0 ? <div className="mt-6"><TitleGrid titles={titles} /></div> : <p className="mt-5 text-ink-muted">No titles matched that search.</p>}
        </div>
      )}
    </>
  );
}

function SearchForm({ query = "" }: { query?: string }) {
  return (
    <form action="/search" className="mt-7 flex max-w-2xl gap-3">
      <label htmlFor="search-query" className="sr-only">Search films and series</label>
      <input
        id="search-query"
        name="q"
        type="search"
        defaultValue={query}
        autoComplete="off"
        placeholder="Search films and series… e.g. Inception"
        className="min-h-11 min-w-0 flex-1 rounded-xl border border-ink/25 bg-surface px-4 text-ink placeholder:text-ink-muted focus-visible:border-gold"
      />
      <Button type="submit" className="shrink-0">
        <SearchIcon aria-hidden="true" />
        Search
      </Button>
    </form>
  );
}
