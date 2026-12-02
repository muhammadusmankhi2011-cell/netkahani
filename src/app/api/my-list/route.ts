import { connection, NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/auth/same-origin";
import { getCurrentUser } from "@/lib/auth/session";
import { getStore } from "@/lib/db";
import { myListItemSchema } from "@/lib/validation/my-list";

// The user id always comes from the session cookie, never from anything the request says.

function reply(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

const unauthorized = () => reply({ error: "Sign in to manage My List." }, 401);

export async function GET() {
  await connection();
  const user = await getCurrentUser();
  if (!user) return unauthorized();
  return reply({ items: getStore().myList.list(user.id) });
}

/** The checks both changes share: from this site, signed in, and a sensible title id. */
async function readChange(request: Request) {
  if (!isSameOrigin(request.headers)) return { refusal: reply({ error: "That request did not come from this site." }, 403) };
  const user = await getCurrentUser();
  if (!user) return { refusal: unauthorized() };
  const parsed = myListItemSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return { refusal: reply({ error: "Send a valid TMDB id and media type." }, 400) };
  return { user, item: parsed.data };
}

export async function POST(request: Request) {
  const change = await readChange(request);
  if (change.refusal) return change.refusal;
  const result = getStore().myList.add(change.user.id, change.item.tmdbId, change.item.mediaType);
  return reply(result, result.created ? 201 : 200);
}

export async function DELETE(request: Request) {
  const change = await readChange(request);
  if (change.refusal) return change.refusal;
  return reply({ deleted: getStore().myList.remove(change.user.id, change.item.tmdbId, change.item.mediaType) });
}
