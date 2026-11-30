import { Suspense } from "react";
import type { Metadata } from "next";
import { TrailerFeed } from "@/components/browse/TrailerFeed";
import { getTrailerFeed } from "@/lib/tmdb-browse";

export const metadata: Metadata = {
  title: "Trailers",
  description: "The newest official trailers from films in cinemas now and opening soon.",
};

export default function TrailersPage() {
  return (
    <section className="gutter mx-auto max-w-7xl pt-28 pb-20 sm:pt-32">
      <h1 className="font-display text-hero font-semibold text-balance text-ink">New trailers</h1>
      <p className="mt-4 max-w-xl leading-relaxed text-pretty text-ink-muted">
        The latest official trailers from films in cinemas now and opening soon, newest first.
      </p>
      <Suspense fallback={<FeedSkeleton />}>
        <Feed />
      </Suspense>
    </section>
  );
}

async function Feed() {
  return <TrailerFeed items={await getTrailerFeed()} />;
}

function FeedSkeleton() {
  return (
    <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
      {Array.from({ length: 6 }, (_, i) => <div key={i} className="aspect-video animate-pulse rounded-xl bg-surface" />)}
    </div>
  );
}
