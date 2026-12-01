import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/browse/PageHeader";
import { TrailerFeed, TrailerFeedSkeleton } from "@/components/browse/TrailerFeed";
import { getTrailerFeed } from "@/lib/tmdb-browse";

export const metadata: Metadata = {
  title: "Trailers",
  description: "The newest official trailers from films in cinemas now and opening soon.",
};

export default function TrailersPage() {
  return (
    <>
      <PageHeader
        scene="cinema-hall"
        title="Now playing: new trailers"
        description="The latest official trailers from films in cinemas now and opening soon, newest first."
      />
      <section aria-label="Trailers" className="gutter mx-auto max-w-[1600px] pt-4">
        <Suspense fallback={<TrailerFeedSkeleton />}>
          <Feed />
        </Suspense>
      </section>
    </>
  );
}

async function Feed() {
  return <TrailerFeed items={await getTrailerFeed()} />;
}
