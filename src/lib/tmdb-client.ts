import "server-only";
import { cacheLife } from "next/cache";

/**
 * The one place that talks to TMDB. Server-only: the API key is read here
 * and never reaches the browser. Every response is cached for an hour.
 */

const API_ROOT = "https://api.themoviedb.org/3";
const CACHE_SECONDS = 60 * 60;
const REQUEST_TIMEOUT_MS = 8_000;
const MAX_ATTEMPTS = 3;
let hasWarnedAboutTmdb = false;

// Logs the endpoint and reason once, never the full URL: the URL carries the
// API key (and search queries are the user's own words).
function warnOnce(path: string, reason: string) {
  if (hasWarnedAboutTmdb) return;
  hasWarnedAboutTmdb = true;
  console.warn(`TMDB request failed (${path.split("?")[0]}: ${reason}); NetKahani is showing local fallback titles where possible.`);
}

function retryDelay(response: Response | null, attempt: number): number {
  const retryAfter = response?.headers.get("retry-after");
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1_000, 10_000);
  }
  return 300 * 2 ** attempt;
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/** GETs a TMDB v3 path (e.g. "/movie/popular?page=2"); null when it fails. */
export async function request<T>(path: string): Promise<T | null> {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    warnOnce(path, "TMDB_API_KEY is not set");
    return null;
  }

  const url = `${API_ROOT}${path}${path.includes("?") ? "&" : "?"}api_key=${encodeURIComponent(key)}&language=en-US`;
  let reason = "network error";

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        next: { revalidate: CACHE_SECONDS },
        signal: controller.signal,
      });
      if (response.ok) return await response.json() as T;

      reason = `HTTP ${response.status}`;
      const retryable = response.status === 429 || response.status >= 500;
      if (!retryable || attempt === MAX_ATTEMPTS - 1) break;
      await wait(retryDelay(response, attempt));
    } catch (error) {
      reason = error instanceof Error ? error.name : "network error";
      if (attempt === MAX_ATTEMPTS - 1) break;
      await wait(retryDelay(null, attempt));
    } finally {
      clearTimeout(timeout);
    }
  }

  warnOnce(path, reason);
  return null;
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
