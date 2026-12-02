/**
 * CSRF protection: another website must not be able to make your browser change your account or list.
 * Browsers attach an Origin header to every POST and DELETE, and a page cannot fake it. We require it
 * to name this same site. (Server Actions get this check from Next.js; route handlers do not.)
 */
export function isSameOrigin(headers: { get(name: string): string | null }): boolean {
  const origin = headers.get("origin");
  const host = headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
