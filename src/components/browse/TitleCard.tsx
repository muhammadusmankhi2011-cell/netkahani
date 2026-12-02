"use client";

import { useState, ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { StarIcon } from "lucide-react";
import { formatRating } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { Title } from "@/types/title";
import { MyListButton } from "@/components/account/MyListButton";
import { PlayTrailerButton } from "./player/PlayTrailerButton";
import { TitlePoster } from "./TitlePoster";

type TitleCardProps = {
  title: Title;
  /** Position in the surrounding <PlayQueue>, for the Play button. */
  index?: number;
  /** "rating": a rating badge on the poster (top-rated shelves). */
  badge?: "rating";
  /** Name the poster for the page-change flight to the title page. Only where a film appears once on the page (grids), never in rows that can repeat it. */
  morph?: boolean;
};

/**
 * A poster card: the poster links to the title page; under it, the title,
 * year and rating. On hover or keyboard focus (pointer devices) a preview
 * slides in with the backdrop, genres and a short story, plus a Play button
 * that opens the fullscreen player with the rest of the row queued. The
 * backdrop image loads only on the first hover, so rows stay light.
 * Ordinary cards have no ornate frame: that is kept for featured items.
 */
export function TitleCard({ title, index, badge, morph = false }: TitleCardProps) {
  const [previewed, setPreviewed] = useState(false);
  const href = `/title/${title.id}?type=${title.mediaType}`;
  const rating = formatRating(title.voteAverage);
  const backdrop = tmdbImageUrl(title.backdropPath, "w300");
  const wake = () => setPreviewed(true);

  return (
    <article className="group/card relative" onPointerEnter={wake} onFocusCapture={wake}>
      <Link
        href={href}
        className="relative block aspect-2/3 overflow-hidden rounded-xl bg-surface ring-1 ring-ink/8 shadow-[0_14px_30px_-18px_rgb(0_0_0/0.9)] transition-transform duration-200 ease-(--ease-ui) group-hover/card:-translate-y-0.5 focus-visible:-translate-y-0.5"
      >
        {/* The poster zooms a touch inside its frame; the frame never grows. */}
        {/* Opening the title page, this poster flies into the big one there
            (same name on both ends; see title/[id]/page.tsx). */}
        <Flight name={morph ? `poster-${title.id}` : null}>
          <span className="absolute inset-0 transition-transform duration-500 ease-(--ease-ui) group-hover/card:scale-[1.03]">
            <TitlePoster title={title} alt="" sizes="(max-width: 640px) 44vw, (max-width: 768px) 30vw, (max-width: 1024px) 22vw, 15vw" />
          </span>
        </Flight>
        <span className="sr-only">
          {title.title}
          {title.year !== null && `, ${title.year}`}
          {rating && `, rated ${rating} out of 10`}
        </span>
        {badge === "rating" && rating && (
          <span aria-hidden="true" className="nk-tag absolute bottom-2 left-2 tabular-nums">
            <StarIcon className="size-3 fill-current text-gold-soft" />
            {rating}
          </span>
        )}
        {/* Preview on hover/focus (mouse and trackpad only; touch taps go
            straight to the title). It waits 180ms for the pointer to settle,
            so sweeping across a row doesn't flash every card; leaving is
            immediate (the delay is on the hover state only). It is only
            rendered after the first hover or focus: 60 hidden previews in
            the page's HTML cost more than they gave. */}
        {previewed && (
        <span
          aria-hidden="true"
          className="absolute inset-0 hidden flex-col bg-midnight/94 opacity-0 transition-opacity starting:opacity-0 duration-200 ease-(--ease-ui) group-focus-within/card:opacity-100 group-hover/card:opacity-100 group-hover/card:[transition-delay:180ms] pointer-fine:flex"
        >
          <span className="relative block aspect-video w-full shrink-0 bg-surface">
            {backdrop && <Image src={backdrop} alt="" fill sizes="240px" className="object-cover" />}
            <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-transparent to-midnight/94" />
          </span>
          <span className="flex min-h-0 flex-1 flex-col gap-1.5 px-3 pt-1 pb-3">
            <span className="line-clamp-2 font-display text-[0.95rem] leading-snug font-semibold text-ink">{title.title}</span>
            <span className="flex items-center gap-2 text-[0.6875rem] text-ink-muted tabular-nums">
              {title.year !== null && <span>{title.year}</span>}
              {rating && (
                <span className="inline-flex items-center gap-0.5">
                  <StarIcon className="size-3 fill-current text-gold-soft" />
                  {rating}
                </span>
              )}
            </span>
            {title.genres.length > 0 && (
              <span className="flex flex-wrap gap-1">
                {title.genres.slice(0, 2).map((genre) => (
                  <span key={genre} className="nk-tag font-medium">{genre}</span>
                ))}
              </span>
            )}
            <span className="line-clamp-3 text-xs leading-relaxed text-ink/80">{title.overview || "No synopsis yet."}</span>
          </span>
        </span>
        )}
      </Link>
      {/* Beside the poster link, never inside it (a button inside a link is invalid). Always visible on touch screens
          and once saved; on mouse devices it fades in with the card's hover or focus, like Play. */}
      <div className="absolute top-2 left-2 opacity-100 transition-opacity duration-200 ease-(--ease-ui) pointer-fine:opacity-0 pointer-fine:group-hover/card:opacity-100 pointer-fine:group-focus-within/card:opacity-100 pointer-fine:has-[[aria-pressed=true]]:opacity-100">
        <MyListButton id={title.id} mediaType={title.mediaType} title={title.title} className="size-10" />
      </div>
      {index !== undefined && (
        <div className="absolute top-2 right-2 opacity-100 transition-opacity duration-200 ease-(--ease-ui) pointer-fine:opacity-0 pointer-fine:group-hover/card:opacity-100 pointer-fine:group-focus-within/card:opacity-100">
          <PlayTrailerButton index={index} variant="icon" className="size-10" />
        </div>
      )}
      <div className="mt-2 px-0.5">
        <p className="truncate text-sm font-medium text-ink">{title.title}</p>
        <p className="text-xs text-ink-muted tabular-nums">
          {[title.year, rating ? `★ ${rating}` : null].filter(Boolean).join(" · ") || " "}
        </p>
      </div>
    </article>
  );
}

function Flight({ name, children }: { name: string | null; children: React.ReactNode }) {
  return name ? (
    <ViewTransition name={name} share="nk-morph" default="none">
      {children}
    </ViewTransition>
  ) : (
    children
  );
}
