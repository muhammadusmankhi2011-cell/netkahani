import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOutAction } from "@/lib/auth/actions";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCurrentUser } from "@/lib/supabase/server";
import type { MyListItem } from "@/lib/validation/my-list";
import { MyListClient } from "./MyListClient";

export const metadata: Metadata = {
  title: "My List",
  description: "Your saved official trailers on NetKahani.",
  robots: { index: false, follow: false },
};

export default async function MyListPage() {
  if (!isSupabaseConfigured()) {
    return (
      <section className="account-setup-state" aria-labelledby="my-list-heading">
        <h1 id="my-list-heading">Accounts are not set up yet</h1>
        <p>My List will be ready after you add the Supabase URL and publishable key to <code>.env.local</code>.</p>
      </section>
    );
  }

  const { client, user } = await getCurrentUser();
  if (!client || !user) redirect("/signin?next=/my-list");

  const { data, error } = await client
    .from("my_list")
    .select("id, tmdb_id, media_type, added_at")
    .order("added_at", { ascending: false });

  const items: MyListItem[] = data?.map((item) => ({
    id: item.id,
    tmdbId: item.tmdb_id,
    mediaType: item.media_type,
    addedAt: item.added_at,
  })) ?? [];

  return (
    <section className="my-list-page" aria-labelledby="my-list-heading">
      <h1 id="my-list-heading">My List</h1>
      <p>Signed in as {user.email ?? "your account"}.</p>
      <form action={signOutAction} className="my-list-sign-out">
        <button type="submit">Sign out</button>
      </form>
      <MyListClient initialItems={items} initialError={error ? "Could not load your saved trailers. Please refresh the page." : undefined} />
    </section>
  );
}
