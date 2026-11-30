"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { StarIcon } from "lucide-react";
import { formatRating } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { Title } from "@/types/title";
import { PlayTrailerButton } from "./player/PlayTrailerButton";
import { TitlePoster } from "./TitlePoster";

type TitleCardProps = {
  title: Title;
  /** Position in the surrounding <PlayQueue>, for the Play button. */
  index?: number;
  /** "rating": a rating badge on the poster (top-rated shelves). */
  badge?: "rating";
};

/**
 * A poster card: the poster links to the title page; under it, the title,
 * year and rating. On hover or keyboard focus (pointer devices) a preview
 * slides in with the backdrop, genres and a short story, plus a Play button
 * that opens the fullscreen player with the rest of the row queued. The
 * backdrop image loads only on the first hover, so rows stay light.
 * Ordinary cards have no ornate frame: that is kept for featured items.
 */
export function TitleCard({ title, index, badge }: TitleCardProps) {
  const [previewed, setPreviewed] = useState(false);
  const href = `/title/${title.id}?type=${title.mediaType}`;
  const rating = formatRating(title.voteAverage);
  const backdrop = tmdbImageUrl(title.backdropPath, "w300");
  const wake = () => setPreviewed(true);

  return (
    <article className="group/card relative" onPointerEnter={wake} onFocusCapture={wake}>
      <Link
        href={href}
        className="relative block aspect-2/3 overflow-hidden rounded-xl bg-surface ring-1 ring-ink/5 transition-[transform,box-shadow] duration-300 ease-(--ease-out-soft) group-hover/card:-translate-y-1 group-hover/card:ring-ink/30 focus-visible:-translate-y-1"
      >
        <TitlePoster title={title} alt="" sizes="(max-width: 640px) 44vw, (max-width: 768px) 30vw, (max-width: 1024px) 22vw, 15vw" />
        <span className="sr-only">
          {title.title}
          {title.year !== null && `, ${title.year}`}
          {rating && `, rated ${rating} out of 10`}
        </span>
        {badge === "rating" && rating && (
          <span aria-hidden="true" className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-midnight/85 px-2 py-0.5 text-xs font-semibold text-ink tabular-nums">
            <StarIcon className="size-3 fill-current text-gold-soft" />
            {rating}
          </span>
        )}
        {/* Preview on hover/focus (mouse and trackpad only; touch taps go straight to the title). */}
        <span aria-hidden="true" className="absolute inset-0 hidden flex-col bg-midnight/92 opacity-0 transition-opacity duration-300 ease-(--ease-out-soft) group-focus-within/card:opacity-100 group-hover/card:opacity-100 pointer-fine:flex">
          <span className="relative block aspect-video w-full shrink-0 bg-surface">
            {previewed && backdrop && <Image src={backdrop} alt="" fill sizes="240px" className="object-cover" />}
          </span>
          <span className="flex min-h-0 flex-1 flex-col gap-1.5 p-3">
            {title.genres.length > 0 && (
              <span className="flex flex-wrap gap-1">
                {title.genres.slice(0, 2).map((genre) => (
                  <span key={genre} className="rounded-full border border-ink/20 px-2 py-0.5 text-[0.6875rem] text-ink/85">{genre}</span>
                ))}
              </span>
            )}
            <span className="line-clamp-4 text-xs leading-relaxed text-ink/85">{title.overview || "No synopsis yet."}</span>
          </span>
        </span>
      </Link>
      {index !== undefined && (
        <div className="absolute top-2 right-2 opacity-100 transition-opacity duration-200 pointer-fine:opacity-0 pointer-fine:group-hover/card:opacity-100 pointer-fine:group-focus-within/card:opacity-100">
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
