import "server-only";

import { cookies, headers } from "next/headers";
import { getStore } from "@/lib/db";
import { createSession, endSession, readSession, SESSION_DAYS } from "./accounts.ts";
import { SESSION_COOKIE } from "./cookie-name";

/**
 * The link between the browser's cookie and the sessions table. The cookie holds a random token and
 * nothing else; who it belongs to is looked up here, on the server, every time.
 */

export type SessionUser = { id: string; email: string; displayName: string };

// Never hand the whole database row around: it carries the password hash.
const publicUser = ({ id, email, displayName }: SessionUser): SessionUser => ({ id, email, displayName });

async function cookieOptions() {
  return {
    httpOnly: true, // page scripts cannot read it
    sameSite: "lax" as const, // not sent along with other sites' form posts
    path: "/",
    // "secure" cookies travel only over https. `npm start` on this computer is plain http, where
    // Safari would drop them, so we ask for it only when a production request really is https.
    secure: process.env.NODE_ENV === "production" && (await headers()).get("x-forwarded-proto") === "https",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

/** Signs this browser in. Any session it already had is ended first, so the token always changes. */
export async function startSession(userId: string): Promise<void> {
  const jar = await cookies();
  const store = getStore();
  endSession(store, jar.get(SESSION_COOKIE)?.value);
  const { token } = createSession(store, userId);
  jar.set(SESSION_COOKIE, token, await cookieOptions());
}

/** Who is signed in? For pages and route handlers; changes no cookies. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // No cookie means no reason to open the database at all.
  const session = token ? readSession(getStore(), token) : null;
  return session ? publicUser(session.user) : null;
}

/**
 * The same, and keeps an active person signed in: the 30 days start again when they come back.
 * Only for route handlers and actions (a page cannot write cookies). A dead cookie is removed.
 */
export async function refreshSession(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = readSession(getStore(), token, { slide: true });
  if (!session) {
    jar.delete(SESSION_COOKIE);
    return null;
  }
  if (session.renewed) jar.set(SESSION_COOKIE, token, await cookieOptions());
  return publicUser(session.user);
}

export async function signOutHere(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) endSession(getStore(), token);
  jar.delete(SESSION_COOKIE);
}

export async function signOutAllDevices(): Promise<void> {
  const user = await getCurrentUser();
  if (user) getStore().sessions.deleteForUser(user.id);
  (await cookies()).delete(SESSION_COOKIE);
}
