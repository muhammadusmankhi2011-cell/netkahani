import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";
import { getSupabaseConfig } from "@/lib/supabase/env";

/** Pages that need an account. Everything else is open to visitors. */
const PRIVATE_PATHS = ["/my-list"];

/**
 * Two jobs, both about the sign-in cookies:
 * 1. Keep a signed-in visitor's session fresh on every page (a Server Component cannot
 *    write cookies, so without this the session would quietly expire after about an hour).
 * 2. Send a signed-out visitor who opens a private page (My List) to sign-in, remembering
 *    where they wanted to go.
 * Visitors with no Supabase cookie and a public page cost nothing: we return right away.
 */
export async function proxy(request: NextRequest) {
  const config = getSupabaseConfig();
  if (!config) return NextResponse.next({ request });

  const { pathname, search } = request.nextUrl;
  const isPrivate = PRIVATE_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  const hasSession = request.cookies.getAll().some((cookie) => cookie.name.startsWith("sb-"));
  if (!hasSession && !isPrivate) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient<Database>(config.url, config.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getClaims checks the token's signature; with no cookie it answers without calling the network.
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims && isPrivate) {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    const redirect = NextResponse.redirect(url);
    // Keep any cookies the refresh attempt cleared.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  return response;
}

export const config = {
  // Skip assets and API routes (route handlers refresh their own session when they call getUser).
  matcher: ["/((?!api/|_next/static|_next/image|art/|icon.svg|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|mp4|woff2?)$).*)"],
};
