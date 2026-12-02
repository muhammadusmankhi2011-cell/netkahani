/**
 * "Where to go after signing in" comes from the address bar (?next=...), so it
 * is untrusted. Only a path on this same site is allowed. Anything that could
 * jump to another website (//evil.com, /\evil.com, https:..., javascript:...)
 * falls back to a safe page.
 */
export const DEFAULT_NEXT = "/my-list";

export function safeNext(value: unknown, fallback: string = DEFAULT_NEXT): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 600) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  // Backslashes and control characters are read as "/" by some browsers.
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return fallback;
  try {
    const parsed = new URL(value, "http://nk.invalid");
    if (parsed.origin !== "http://nk.invalid") return fallback;
  } catch {
    return fallback;
  }
  return value;
}

/** A link to the sign-in page that returns the visitor to `next` afterwards. */
export function accountHref(page: "/sign-in" | "/sign-up", next?: string | null): string {
  const target = safeNext(next, "");
  return target ? `${page}?next=${encodeURIComponent(target)}` : page;
}

/** "movie:27205" is how a pending My List add travels through sign-in (in the ?add= part of `next`). */
export function addParam(mediaType: "movie" | "tv", tmdbId: number): string {
  return `${mediaType}:${tmdbId}`;
}

export function parseAddParam(value: string | null): { mediaType: "movie" | "tv"; tmdbId: number } | null {
  const match = /^(movie|tv):(\d{1,10})$/.exec(value ?? "");
  if (!match) return null;
  const tmdbId = Number(match[2]);
  if (!Number.isSafeInteger(tmdbId) || tmdbId < 1 || tmdbId > 2_147_483_647) return null;
  return { mediaType: match[1] as "movie" | "tv", tmdbId };
}
