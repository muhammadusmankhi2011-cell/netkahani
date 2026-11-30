import "server-only";
import { cacheLife } from "next/cache";

/**
 * The one place that talks to TMDB. Server-only: the API key is read here
 * and never reaches the browser. Every response is cached for an hour.
 */

const API_ROOT = "https://api.themoviedb.org/3";
const CACHE_SECONDS = 60 * 60;
let hasWarnedAboutTmdb = false;

// Logs the endpoint and reason once, never the full URL: the URL carries the
// API key (and search queries are the user's own words).
function warnOnce(path: string, reason: string) {
  if (hasWarnedAboutTmdb) return;
  hasWarnedAboutTmdb = true;
  console.warn(`TMDB request failed (${path.split("?")[0]}: ${reason}); NetKahani is showing local fallback titles where possible.`);
}

/** GETs a TMDB v3 path (e.g. "/movie/popular?page=2"); null when it fails. */
export async function request<T>(path: string): Promise<T | null> {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    warnOnce(path, "TMDB_API_KEY is not set");
    return null;
  }

  try {
    const response = await fetch(`${API_ROOT}${path}${path.includes("?") ? "&" : "?"}api_key=${encodeURIComponent(key)}&language=en-US`, {
      next: { revalidate: CACHE_SECONDS },
    });
    if (!response.ok) {
      warnOnce(path, `HTTP ${response.status}`);
      return null;
    }
    return await response.json() as T;
  } catch (error) {
    warnOnce(path, error instanceof Error ? error.name : "network error");
    return null;
  }
}

/**
 * Today's date as "YYYY-MM-DD", for "released before today" and "coming
 * soon" filters. Cached for an hour because, with Cache Components on,
 * reading the clock while prerendering is otherwise a build error.
 */
export async function today(): Promise<string> {
  "use cache";
  cacheLife("hours");
  return new Date().toISOString().slice(0, 10);
}
