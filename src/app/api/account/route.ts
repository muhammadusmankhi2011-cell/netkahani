import { connection, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { AccountSnapshot } from "@/lib/account-types";
import type { MyListItem } from "@/lib/validation/my-list";

const privateHeaders = { "Cache-Control": "private, no-store" };

/**
 * GET /api/account: who is signed in, and what is on their My List, in one call.
 * It always answers 200 (signed out is a normal answer, not an error), so a
 * visitor's browser console stays clean. The page reads it once and shares it
 * with the header and every My List button.
 */
export async function GET() {
  // Always answer for this request, never from a build-time copy (a build without keys would freeze "unconfigured").
  await connection();
  if (!isSupabaseConfigured()) return json({ status: "unconfigured" });

  const { client, user } = await getCurrentUser();
  if (!client || !user) return json({ status: "signed-out" });

  const { data, error } = await client
    .from("my_list")
    .select("id, tmdb_id, media_type, added_at")
    .order("added_at", { ascending: false });

  const items: MyListItem[] = (data ?? []).map((row) => ({ id: row.id, tmdbId: row.tmdb_id, mediaType: row.media_type, addedAt: row.added_at }));
  const name = typeof user.user_metadata?.display_name === "string" ? user.user_metadata.display_name : null;
  return json({ status: "signed-in", user: { email: user.email ?? null, name }, items, listError: Boolean(error) });
}

function json(body: AccountSnapshot) {
  return NextResponse.json(body, { headers: privateHeaders });
}
