import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GenreResults } from "@/components/browse/GenreResults";
import { ChapterRail } from "@/components/browse/ChapterRail";
import { PageHeader, PageHeaderSkeleton } from "@/components/browse/PageHeader";
import { TitleGridSkeleton } from "@/components/browse/TitleGrid";
import { SegmentedLinks } from "@/components/ui/segmented";
import { DISTRICTS, GENRE_SORTS, genresIn, getGenre, parseSort, type Genre, type GenreSort } from "@/lib/genres";
import { genreBackdrop } from "@/lib/art-pool";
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
      <ChapterRail items={[{ id: "top", label: genre.label }, { id: "results", label: "Titles" }, { id: "neighbours", label: "More genres" }]} label={`Chapters of ${genre.label}`} />
      <PageHeader id="top" scene={genre.scene} backdrop={await genreBackdrop(first.titles, genre.label)} title={genre.label} description={genre.description}>
        <SortLinks slug={genre.slug} current={sort} />
      </PageHeader>
      <section id="results" aria-label={`${genre.label} titles`} className="gutter mx-auto max-w-[1600px] scroll-mt-20 pt-4">
        {/* key: a new sort starts a fresh list instead of appending to the old one. */}
        <GenreResults key={sort} genreId={genre.id} genreLabel={genre.label} sort={sort} initial={first.titles} initialHasMore={first.hasMore} />
      </section>
      <Neighbours genre={genre} />
    </>
  );
}

/** Sort options as links, so each sort has its own shareable URL and back works. */
function SortLinks({ slug, current }: { slug: string; current: GenreSort }) {
  const items = GENRE_SORTS.map((option) => ({
    ...option,
    href: option.value === "popular" ? `/genres/${slug}` : `/genres/${slug}?sort=${option.value}`,
  }));
  return <SegmentedLinks items={items} value={current} label="Sort titles" />;
}

/** The other genres in the same corner of town, then the way back to all of them. */
function Neighbours({ genre }: { genre: Genre }) {
  const district = DISTRICTS.find((item) => item.scene === genre.scene);
  const others = genresIn(genre.scene).filter((item) => item.slug !== genre.slug);
  return (
    <nav id="neighbours" aria-labelledby="neighbours-heading" className="nk-scrub gutter mx-auto scroll-mt-20 mt-(--space-section) max-w-[1600px] border-t border-ink/10 pt-10 pb-4">
      <h2 id="neighbours-heading" className="font-display text-row-title font-semibold text-ink">
        {district ? `More ${district.name.charAt(0).toLowerCase()}${district.name.slice(1)}` : "More genres"}
      </h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {others.map((item) => (
          <li key={item.slug}>
            <Link href={`/genres/${item.slug}`} className="nk-plaque font-semibold">{item.label}</Link>
          </li>
        ))}
        <li>
          <Link href="/genres" className="nk-plaque">All genres</Link>
        </li>
      </ul>
    </nav>
  );
}

function GenrePageFallback() {
  return (
    <div role="status">
      <span className="sr-only">Loading titles…</span>
      <PageHeaderSkeleton />
      <div className="gutter mx-auto max-w-[1600px] pt-4">
        <TitleGridSkeleton />
      </div>
    </div>
  );
}
