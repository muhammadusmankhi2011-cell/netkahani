import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { MyListGrid, type MyListEntry } from "@/components/account/MyListGrid";
import { PageHeader } from "@/components/browse/PageHeader";
import { TitleGridSkeleton } from "@/components/browse/TitleGrid";
import { accountHref } from "@/lib/auth/safe-next";
import { getCurrentUser } from "@/lib/auth/session";
import { getStore } from "@/lib/db";
import { getTitleDetailsById } from "@/lib/tmdb";

export const metadata: Metadata = {
  title: "My List",
  description: "Your saved official trailers on NetKahani.",
  robots: { index: false, follow: false },
};

/**
 * My List. The header is static, so it appears at once; the list streams in behind a skeleton.
 * Signed-out visitors never get here (src/proxy.ts sends them to sign-in first); the redirect below is a second lock.
 */
export default function MyListPage() {
  return (
    <>
      <PageHeader scene="rooftop-kites" size="short" title="My List" description="Trailers you saved for later, newest first." />
      <div className="gutter mx-auto max-w-[1600px] pb-(--space-section)">
        <Suspense fallback={<div role="status"><span className="sr-only">Loading your list…</span><TitleGridSkeleton count={12} /></div>}>
          <MyListContent />
        </Suspense>
      </div>
    </>
  );
}

async function MyListContent() {
  // Only for a real visit: never at build time, and not when a link is prefetched.
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect(accountHref("/sign-in", "/my-list"));

  // TMDB details come from our own server helper (the API key never reaches the browser).
  // A title TMDB can no longer find still shows, so it can be removed.
  const entries: MyListEntry[] = await Promise.all(
    getStore().myList.list(user.id).map(async (row) => {
      const details = await getTitleDetailsById(row.tmdbId, row.mediaType);
      const title = details
        ? { id: details.id, mediaType: details.mediaType, title: details.title, overview: details.overview, year: details.year, genres: details.genres, posterPath: details.posterPath, backdropPath: details.backdropPath, voteAverage: details.voteAverage }
        : null;
      return { ...row, title };
    }),
  );

  return <MyListGrid entries={entries} />;
}
