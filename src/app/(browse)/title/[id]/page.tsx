import { ChapterRail } from "@/components/browse/ChapterRail";
import { Suspense, ViewTransition } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StarIcon } from "lucide-react";
import { FactList } from "@/components/browse/FactList";
import { OrnateFrame } from "@/components/browse/frame/OrnateFrame";
import { MyListButton } from "@/components/account/MyListButton";
import { PlayTrailerButton } from "@/components/browse/player/PlayTrailerButton";
import { toPlayItem } from "@/components/browse/player/types";
import { RowList } from "@/components/browse/Row";
import { SceneBackdrop } from "@/components/browse/scene/SceneBackdrop";
import { CastRow, TrailerThumbs } from "@/components/browse/title/TitleSections";
import { TitlePoster } from "@/components/browse/TitlePoster";
import { genreForName } from "@/lib/genres";
import { getBestTrailer, getTitleDetailsById } from "@/lib/tmdb";
import { getOfficialTrailers } from "@/lib/trailer";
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

/** "148" → "2h 28m". */
function runtimeText(minutes: number | null): string | null {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}

/**
 * A title's own page: its still runs full-bleed behind a dusk wash, the
 * poster stands in the ornate frame (the one framed card on the page), and
 * the glowing Play trailer button is the first thing to press. Below: every
 * official trailer, the cast with photos, and more like it.
 */
async function TitlePageContent({ params, searchParams }: TitlePageProps) {
  const [{ id: rawId }, query] = await Promise.all([params, searchParams]);
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();

  const title = await getTitleDetailsById(id, mediaTypeFrom(query.type));
  if (!title) notFound();

  const trailer = getBestTrailer(title.videos);
  const trailers = getOfficialTrailers(title.videos);
  const rating = title.voteAverage > 0 ? title.voteAverage.toFixed(1) : null;

  return (
    <>
      <section id="overview" data-rail="overview" aria-labelledby="title-heading" className="relative isolate overflow-hidden pt-28 pb-(--space-block) sm:pt-36 lg:flex lg:min-h-[min(92svh,900px)] lg:flex-col lg:justify-end">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <SceneBackdrop mood="dusk" backdrop={title.backdropPath} priority />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-b from-transparent via-midnight/90 via-45% to-midnight" />
        </div>
        {/* Night gathers on the left behind the words. */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(11_16_32/0.92)_10%,rgb(11_16_32/0.55)_50%,transparent_85%)]" />
        <div className="gutter mx-auto grid max-w-[1400px] items-end gap-10 md:grid-cols-[minmax(13rem,19rem)_1fr] lg:gap-16">
          <div className="relative mx-auto aspect-2/3 w-[min(68vw,19rem)] animate-rise md:mx-0 md:w-full">
            <ViewTransition name={`poster-${title.id}`} share="nk-morph" default="none">
              <div className="absolute inset-[3%] overflow-hidden rounded-lg bg-surface shadow-[0_30px_60px_-20px_rgb(0_0_0/0.9)]">
                <TitlePoster title={title} alt={`Poster for ${title.title}`} sizes="(max-width: 768px) 68vw, 19rem" priority />
              </div>
            </ViewTransition>
            <OrnateFrame />
          </div>
          <div className="nk-hdr-words max-w-3xl pb-2">
            <h1 id="title-heading" className="animate-rise font-display text-hero font-semibold tracking-[-0.02em] text-balance text-ink [animation-delay:60ms]">
              {title.title}
            </h1>
            {title.tagline && <p className="mt-3 animate-rise font-display text-xl text-pretty text-ink/80 italic [animation-delay:120ms]">{title.tagline}</p>}
            <div className="mt-5 flex animate-rise flex-wrap items-center gap-x-5 gap-y-3 [animation-delay:180ms]">
              {rating ? (
                <span className="inline-flex items-center gap-1.5 text-lg font-semibold text-ink tabular-nums">
                  <StarIcon aria-hidden="true" className="size-5 fill-current text-gold-soft" />
                  {rating}
                  <span className="text-sm font-normal text-ink-muted">/ 10</span>
                </span>
              ) : (
                <span className="text-sm text-ink-muted">Not yet rated</span>
              )}
              <FactList className="text-base" facts={[title.mediaType === "movie" ? "Film" : "Series", title.year ?? "Year unknown", runtimeText(title.runtime)]} />
            </div>
            {title.genres.length > 0 && (
              <ul aria-label="Genres" className="mt-4 flex animate-rise flex-wrap gap-2 [animation-delay:200ms]">
                {title.genres.map((name) => {
                  const genre = genreForName(name);
                  return (
                    <li key={name}>
                      {genre ? <Link href={`/genres/${genre.slug}`} className="nk-plaque">{name}</Link> : <span className="nk-plaque">{name}</span>}
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-6 max-w-2xl animate-rise text-lg leading-relaxed text-pretty text-ink/90 [animation-delay:240ms]">
              {title.overview || "No synopsis is available for this title."}
            </p>
            <div className="mt-8 flex animate-rise flex-wrap items-center gap-x-5 gap-y-4 [animation-delay:300ms]">
              {/* The glowing Watch trailer button: a soft gold halo behind it. */}
              <PlayTrailerButton queue={[toPlayItem(title, trailer)]} index={0} className="h-14 px-8 text-lg shadow-[0_0_44px_-6px_rgb(230_180_80/0.6)]" />
              <MyListButton variant="stub" id={title.id} mediaType={title.mediaType} title={title.title} className="h-14 px-7 text-lg" />
            </div>
          </div>
        </div>
      </section>

      <ChapterRail items={[{ id: "overview", label: "Overview" }, { id: "trailers", label: "Trailers" }, { id: "cast", label: "Cast" }, { id: "similar", label: "More like it" }]} label="Chapters of this title" />
      <div className="mx-auto flex max-w-[1600px] flex-col gap-(--space-block) pb-4">
        <TrailerThumbs title={title} trailers={trailers} />
        <CastRow cast={title.cast} />
        {title.similar.length > 0 && (
          <section id="similar" data-rail="similar" aria-labelledby="similar-heading" className="nk-scrub scroll-mt-20">
            <h2 id="similar-heading" className="gutter font-display text-row-title font-semibold text-ink">More like {title.title}</h2>
            <RowList label={`More like ${title.title}`} titles={title.similar} />
          </section>
        )}
      </div>
    </>
  );
}

function TitlePageFallback() {
  return (
    <div role="status">
      <span className="sr-only">Loading the title…</span>
      <div aria-hidden="true" className="gutter mx-auto grid max-w-[1400px] items-end gap-10 pt-28 pb-(--space-block) sm:pt-36 md:grid-cols-[minmax(13rem,19rem)_1fr] lg:gap-16">
        <div className="nk-skeleton mx-auto aspect-2/3 w-[min(68vw,19rem)] rounded-2xl md:mx-0 md:w-full" />
        <div className="space-y-4 pb-2">
          <div className="nk-skeleton h-4 w-16 rounded" />
          <div className="nk-skeleton h-16 w-3/4 rounded-xl" />
          <div className="nk-skeleton h-5 w-1/2 rounded" />
          <div className="nk-skeleton h-24 w-full max-w-2xl rounded-lg" />
          <div className="nk-skeleton h-14 w-48 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
