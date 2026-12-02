import { connection, NextResponse } from "next/server";
import type { AccountSnapshot } from "@/lib/account-types";
import { refreshSession } from "@/lib/auth/session";
import { getStore } from "@/lib/db";

/**
 * GET /api/account: who is signed in, and what is on their My List, in one call.
 * It always answers 200 (signed out is a normal answer, not an error), so a visitor's browser console
 * stays clean. It is also where an active session gets its 30 days renewed.
 */
export async function GET() {
  // Always answer for this request, never from a build-time copy.
  await connection();
  const user = await refreshSession();
  if (!user) return json({ status: "signed-out" });
  return json({ status: "signed-in", user: { email: user.email, name: user.displayName }, items: getStore().myList.list(user.id) });
}

function json(body: AccountSnapshot) {
  return NextResponse.json(body, { headers: { "Cache-Control": "private, no-store" } });
}
