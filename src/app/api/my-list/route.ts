import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { myListItemSchema, type MyListItem } from "@/lib/validation/my-list";

const privateHeaders = { "Cache-Control": "private, no-store" };

function unavailable() {
  return NextResponse.json({ error: "Accounts are not set up yet." }, { status: 503, headers: privateHeaders });
}

function unauthorized() {
  return NextResponse.json({ error: "Sign in to manage My List." }, { status: 401, headers: privateHeaders });
}

async function authenticatedClient() {
  const client = await createClient();
  if (!client) return { client: null, user: null };

  const { data, error } = await client.auth.getUser();
  return { client, user: error ? null : data.user };
}

function mapItem(row: { id: string; tmdb_id: number; media_type: "movie" | "tv"; added_at: string }): MyListItem {
  return { id: row.id, tmdbId: row.tmdb_id, mediaType: row.media_type, addedAt: row.added_at };
}

async function readBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export async function GET() {
  const { client, user } = await authenticatedClient();
  if (!client) return unavailable();
  if (!user) return unauthorized();

  const { data, error } = await client
    .from("my_list")
    .select("id, tmdb_id, media_type, added_at")
    .order("added_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load My List." }, { status: 500, headers: privateHeaders });
  return NextResponse.json({ items: data.map(mapItem) }, { headers: privateHeaders });
}

export async function POST(request: Request) {
  const parsed = myListItemSchema.safeParse(await readBody(request));
  if (!parsed.success) {
    return NextResponse.json({ error: "Send a valid TMDB id and media type." }, { status: 400, headers: privateHeaders });
  }

  const { client, user } = await authenticatedClient();
  if (!client) return unavailable();
  if (!user) return unauthorized();

  const { data, error } = await client
    .from("my_list")
    .insert({ user_id: user.id, tmdb_id: parsed.data.tmdbId, media_type: parsed.data.mediaType })
    .select("id, tmdb_id, media_type, added_at")
    .single();

  if (!error) return NextResponse.json({ item: mapItem(data), created: true }, { status: 201, headers: privateHeaders });

  if (error.code === "23505") {
    const { data: existing } = await client
      .from("my_list")
      .select("id, tmdb_id, media_type, added_at")
      .eq("user_id", user.id)
      .eq("tmdb_id", parsed.data.tmdbId)
      .eq("media_type", parsed.data.mediaType)
      .maybeSingle();
    if (existing) return NextResponse.json({ item: mapItem(existing), created: false }, { headers: privateHeaders });
  }

  return NextResponse.json({ error: "Could not save this title." }, { status: 500, headers: privateHeaders });
}

export async function DELETE(request: Request) {
  const parsed = myListItemSchema.safeParse(await readBody(request));
  if (!parsed.success) {
    return NextResponse.json({ error: "Send a valid TMDB id and media type." }, { status: 400, headers: privateHeaders });
  }

  const { client, user } = await authenticatedClient();
  if (!client) return unavailable();
  if (!user) return unauthorized();

  const { data, error } = await client
    .from("my_list")
    .delete()
    .eq("user_id", user.id)
    .eq("tmdb_id", parsed.data.tmdbId)
    .eq("media_type", parsed.data.mediaType)
    .select("id");

  if (error) return NextResponse.json({ error: "Could not remove this title." }, { status: 500, headers: privateHeaders });
  return NextResponse.json({ deleted: data.length > 0 }, { headers: privateHeaders });
}
