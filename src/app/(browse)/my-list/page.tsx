import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AccountsNotSetUp } from "@/components/account/AuthShell";
import { MyListGrid, type MyListEntry } from "@/components/account/MyListGrid";
import { PageHeader } from "@/components/browse/PageHeader";
import { TitleGridSkeleton } from "@/components/browse/TitleGrid";
import { accountHref } from "@/lib/auth/safe-next";
import { getTitleDetailsById } from "@/lib/tmdb";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCurrentUser } from "@/lib/supabase/server";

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
  // The setup screen is a whole page of its own, so it must not sit under the My List header.
  if (!isSupabaseConfigured()) return <AccountsNotSetUp />;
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
  // Only for a real visit: Next's link prefetching must not run the sign-in library ahead of time.
  await connection();
  const { client, user } = await getCurrentUser();
  if (!client || !user) redirect(accountHref("/sign-in", "/my-list"));

  const { data, error } = await client
    .from("my_list")
    .select("id, tmdb_id, media_type, added_at")
    .order("added_at", { ascending: false })
    .limit(200);
  if (error) {
    return (
      <p role="alert" className="max-w-xl rounded-sm bg-destructive/10 px-5 py-4 text-ink ring-1 ring-destructive/50">
        We could not load your list just now. Please refresh the page in a moment.
      </p>
    );
  }

  // TMDB details come from our own server helper (the API key never reaches the browser).
  // A title TMDB can no longer find still shows, so it can be removed.
  const entries: MyListEntry[] = await Promise.all(
    data.map(async (row) => {
      const details = await getTitleDetailsById(row.tmdb_id, row.media_type);
      const title = details
        ? { id: details.id, mediaType: details.mediaType, title: details.title, overview: details.overview, year: details.year, genres: details.genres, posterPath: details.posterPath, backdropPath: details.backdropPath, voteAverage: details.voteAverage }
        : null;
      return { id: row.id, tmdbId: row.tmdb_id, mediaType: row.media_type, addedAt: row.added_at, title };
    }),
  );

  return <MyListGrid entries={entries} />;
}
