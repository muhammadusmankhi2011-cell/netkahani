import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TitleGrid } from "@/components/browse/TitleGrid";
import { GenreSceneHeader } from "@/components/browse/scene/GenreSceneHeader";
import { getBrowseGenre } from "@/lib/genres";
import { getTitlesByGenre } from "@/lib/tmdb";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const genre = getBrowseGenre((await params).id);
  return genre ? { title: `${genre.label} trailers`, description: genre.description } : { title: "Genre not found" };
}

export default function GenrePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<GenrePageFallback />}>
      <GenrePageContent params={params} />
    </Suspense>
  );
}

async function GenrePageContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const genre = getBrowseGenre(id);
  if (!genre) notFound();
  const titles = await getTitlesByGenre(genre.id);

  return (
    <>
      <GenreSceneHeader scene="mountains-dawn" title={genre.label} description={genre.description} />
      <section className="gutter mx-auto max-w-6xl pb-20">
        {titles.length > 0 ? <div className="mt-10"><TitleGrid titles={titles} /></div> : <p className="mt-10 text-ink-muted">No titles are available in this genre yet.</p>}
      </section>
    </>
  );
}

function GenrePageFallback() {
  return (
    <section className="gutter mx-auto max-w-6xl pt-28 pb-20 sm:pt-32">
      <p className="text-sm font-medium text-ink-muted">Genre</p>
      <div className="mt-2 h-12 w-56 animate-pulse rounded-lg bg-surface" />
      <div className="mt-4 h-5 max-w-xl animate-pulse rounded bg-surface" />
    </section>
  );
}
