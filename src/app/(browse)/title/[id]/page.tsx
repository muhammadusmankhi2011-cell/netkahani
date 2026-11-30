import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PlayTrailerButton } from "@/components/browse/player/PlayTrailerButton";
import { toPlayItem } from "@/components/browse/player/types";
import { TitlePoster } from "@/components/browse/TitlePoster";
import { FramedPanel } from "@/components/browse/frame/FramedPanel";
import { DuskBackdrop } from "@/components/browse/scene/DuskBackdrop";
import { getBestTrailer, getTitleDetailsById } from "@/lib/tmdb";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { MediaType } from "@/types/title";

type TitlePageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string | string[] }>;
};

function mediaTypeFrom(value: string | string[] | undefined): MediaType | undefined {
  const type = Array.isArray(value) ? value[0] : value;
  return type === "movie" || type === "tv" ? type : undefined;
}

// The tab title names the film. Reads params like the page body does, so it
// streams in with the page (Cache Components: both are request-time).
export async function generateMetadata({ params, searchParams }: TitlePageProps): Promise<Metadata> {
  const [{ id: rawId }, query] = await Promise.all([params, searchParams]);
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) return { title: "Title not found" };
  const title = await getTitleDetailsById(id, mediaTypeFrom(query.type));
  if (!title) return { title: "Title not found" };
  return {
    title: title.title,
    description: title.overview ? title.overview.slice(0, 160) : `Watch the official trailer for ${title.title}.`,
  };
}

export default function TitlePage({ params, searchParams }: TitlePageProps) {
  return (
    <Suspense fallback={<TitlePageFallback />}>
      <TitlePageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function TitlePageContent({ params, searchParams }: TitlePageProps) {
  const [{ id: rawId }, query] = await Promise.all([params, searchParams]);
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();

  const title = await getTitleDetailsById(id, mediaTypeFrom(query.type));
  if (!title) notFound();

  const trailer = getBestTrailer(title.videos);
  const backdrop = tmdbImageUrl(title.backdropPath, "w780");

  return (
    <section className="relative isolate overflow-hidden pt-28 pb-20 sm:pt-32">
      <DuskBackdrop image={backdrop ? <Image src={backdrop} alt="" fill priority sizes="100vw" className="object-cover object-top opacity-60" /> : undefined} />
      <div className="gutter mx-auto max-w-6xl">
        <FramedPanel as="article" tone="maroon" glow>
          <div className="grid gap-8 p-6 sm:p-10 md:grid-cols-[minmax(13rem,18rem)_1fr] md:items-start lg:gap-12">
            <div className="relative mx-auto aspect-2/3 w-full max-w-[18rem] overflow-hidden rounded-xl border border-ink/20 bg-surface shadow-[0_18px_50px_rgb(0_0_0/0.45)] md:mx-0">
              <TitlePoster title={title} alt={`Poster for ${title.title}`} sizes="(max-width: 768px) 70vw, 18rem" priority />
            </div>
            <div className="max-w-3xl">
              <p className="text-sm font-medium text-ink-muted">{title.mediaType === "movie" ? "Film" : "Series"}</p>
              <h1 className="mt-2 font-display text-hero font-semibold tracking-[-0.02em] text-balance text-ink">{title.title}</h1>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                {title.year ?? "Year unknown"}
                {title.runtime !== null && ` · ${title.runtime} min`}
                {title.genres.length > 0 && ` · ${title.genres.join(", ")}`}
              </p>
              {/* TMDB reports 0 for titles nobody has rated yet; "0.0 / 10" would read as a terrible score. */}
              <p className="mt-3 inline-flex rounded-full border border-ink/20 bg-midnight/60 px-3 py-1 text-sm font-medium text-ink">
                {title.voteAverage > 0 ? (
                  <>
                    {title.voteAverage.toFixed(1)} <span className="ml-1 text-ink-muted">/ 10</span>
                  </>
                ) : (
                  <span className="text-ink-muted">Not yet rated</span>
                )}
              </p>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-ink/90">{title.overview || "No synopsis is available for this title."}</p>
              <div id="trailer" className="mt-7">
                <PlayTrailerButton queue={[toPlayItem(title, trailer)]} index={0} />
              </div>
              <section aria-labelledby="cast-heading" className="mt-10 border-t border-ink/15 pt-6">
                <h2 id="cast-heading" className="font-display text-2xl font-semibold text-ink">Top cast</h2>
                {title.cast.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {title.cast.slice(0, 8).map((person) => (
                      <li key={person} className="rounded-full border border-ink/15 bg-surface px-3 py-1.5 text-sm text-ink-muted">{person}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-ink-muted">Cast details are not available.</p>
                )}
              </section>
            </div>
          </div>
        </FramedPanel>
      </div>
    </section>
  );
}

function TitlePageFallback() {
  return (
    <article className="gutter mx-auto grid max-w-6xl gap-8 pt-28 pb-20 sm:pt-32 md:grid-cols-[minmax(13rem,18rem)_1fr]">
      <div className="aspect-2/3 animate-pulse rounded-2xl bg-surface" />
      <div className="space-y-4 pt-2">
        <div className="h-4 w-16 animate-pulse rounded bg-surface" />
        <div className="h-14 w-2/3 animate-pulse rounded-lg bg-surface" />
        <div className="h-5 w-full max-w-2xl animate-pulse rounded bg-surface" />
      </div>
    </article>
  );
}
