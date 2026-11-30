import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GenreResults } from "@/components/browse/GenreResults";
import { GenreSceneHeader } from "@/components/browse/scene/GenreSceneHeader";
import { GENRE_SORTS, getGenre, parseSort, type GenreSort } from "@/lib/genres";
import { discoverGenre } from "@/lib/tmdb-browse";

type GenrePageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sort?: string | string[] }>;
};

export async function generateMetadata({ params }: GenrePageProps): Promise<Metadata> {
  const genre = getGenre((await params).id);
  return genre ? { title: `${genre.label} trailers`, description: genre.description } : { title: "Genre not found" };
}

export default function GenrePage(props: GenrePageProps) {
  return (
    <Suspense fallback={<GenrePageFallback />}>
      <GenrePageContent {...props} />
    </Suspense>
  );
}

async function GenrePageContent({ params, searchParams }: GenrePageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const genre = getGenre(id);
  if (!genre) notFound();
  const sort = parseSort(query.sort);
  const first = await discoverGenre(genre.id, sort);

  return (
    <>
      <GenreSceneHeader scene={genre.scene} title={genre.label} description={genre.description}>
        <SortLinks slug={genre.slug} current={sort} />
      </GenreSceneHeader>
      <section aria-label={`${genre.label} titles`} className="gutter mx-auto max-w-7xl pb-20">
        {/* key: a new sort starts a fresh list instead of appending to the old one. */}
        <GenreResults key={sort} genreId={genre.id} genreLabel={genre.label} sort={sort} initial={first.titles} initialHasMore={first.hasMore} />
      </section>
    </>
  );
}

/** Sort options as links, so each sort has its own shareable URL and back works. */
function SortLinks({ slug, current }: { slug: string; current: GenreSort }) {
  return (
    <nav aria-label="Sort titles" className="mt-5">
      <ul className="flex flex-wrap gap-2">
        {GENRE_SORTS.map((option) => (
          <li key={option.value}>
            <Link
              href={option.value === "popular" ? `/genres/${slug}` : `/genres/${slug}?sort=${option.value}`}
              aria-current={option.value === current ? "true" : undefined}
              scroll={false}
              className="inline-flex min-h-11 items-center rounded-full border border-ink/25 px-4 text-sm font-medium text-ink/85 transition-[background-color,border-color] duration-200 ease-(--ease-out-soft) hover:border-ink/50 aria-[current=true]:border-ink aria-[current=true]:bg-ink aria-[current=true]:text-midnight"
            >
              {option.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function GenrePageFallback() {
  return (
    <div className="gutter mx-auto max-w-7xl pt-28 pb-20 sm:pt-32" aria-busy="true">
      <div className="h-12 w-56 animate-pulse rounded-lg bg-surface" />
      <div className="mt-4 h-5 max-w-xl animate-pulse rounded bg-surface" />
      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 12 }, (_, i) => <div key={i} className="aspect-2/3 animate-pulse rounded-xl bg-surface" />)}
      </div>
    </div>
  );
}
