"use client";

import { useState } from "react";
import type { GenreSort } from "@/lib/genres";
import type { Title } from "@/types/title";
import { Button } from "@/components/ui/button";
import { PlayQueue } from "./player/PlayQueue";
import { toPlayItem } from "./player/types";
import { TitleCard } from "./TitleCard";

type GenreResultsProps = {
  genreId: number;
  genreLabel: string;
  sort: GenreSort;
  initial: Title[];
  initialHasMore: boolean;
};

const GRID = "grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6";

/**
 * A genre's titles with a "Load more" button. The first page comes from the
 * server; each click fetches the next one from /api/titles and shows
 * skeleton cards while it loads. A button (not infinite scroll) keeps the
 * footer reachable and lets keyboard users decide when to load.
 */
export function GenreResults({ genreId, genreLabel, sort, initial, initialHasMore }: GenreResultsProps) {
  const [titles, setTitles] = useState(initial);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [announcement, setAnnouncement] = useState("");

  async function loadMore() {
    setStatus("loading");
    try {
      const response = await fetch(`/api/titles?genre=${genreId}&sort=${sort}&page=${page + 1}`);
      if (!response.ok) throw new Error(String(response.status));
      const next = (await response.json()) as { titles: Title[]; page: number; hasMore: boolean };
      // TMDB pages can overlap when popularity shifts; skip repeats.
      const known = new Set(titles.map((title) => title.id));
      const fresh = next.titles.filter((title) => !known.has(title.id));
      setTitles((current) => [...current, ...fresh]);
      setPage(next.page);
      setHasMore(next.hasMore);
      setAnnouncement(`${fresh.length} more ${genreLabel.toLowerCase()} titles loaded.`);
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  if (titles.length === 0) {
    return <p className="mt-10 text-ink-muted">No titles are available in this genre right now. Try another sort or come back later.</p>;
  }

  return (
    <>
      <PlayQueue items={titles.map((title) => toPlayItem(title))}>
        <ul className={`mt-8 ${GRID}`}>
          {titles.map((title, index) => (
            <li key={`${title.mediaType}-${title.id}`}>
              <TitleCard title={title} index={index} badge={sort === "top-rated" ? "rating" : undefined} />
            </li>
          ))}
          {status === "loading" &&
            Array.from({ length: 6 }, (_, i) => (
              <li key={`skeleton-${i}`} aria-hidden="true">
                <div className="aspect-2/3 animate-pulse rounded-xl bg-surface" />
              </li>
            ))}
        </ul>
      </PlayQueue>
      <p aria-live="polite" className="sr-only">{announcement}</p>
      <div className="mt-10 flex flex-col items-center gap-3">
        {status === "error" && <p className="text-sm text-ink-muted">Those titles didn’t load. Check your connection and try again.</p>}
        {hasMore ? (
          <Button variant="secondary" onClick={loadMore} disabled={status === "loading"} aria-busy={status === "loading"}>
            {status === "loading" ? "Loading…" : status === "error" ? "Try again" : "Load more"}
          </Button>
        ) : (
          <p className="text-sm text-ink-muted">That’s every {genreLabel.toLowerCase()} title we can show.</p>
        )}
      </div>
    </>
  );
}
