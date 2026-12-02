type FetchImplementation = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

type RequestDependencies = {
  fetchImplementation?: FetchImplementation;
  wait?: (milliseconds: number) => Promise<void>;
};

const REQUEST_TIMEOUT_MS = 8_000;
const MAX_ATTEMPTS = 3;

function retryDelay(response: Response | null, attempt: number): number {
  const retryAfter = response?.headers.get("retry-after");
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1_000, 10_000);
  }
  return 300 * 2 ** attempt;
}

function defaultWait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/**
 * Runs TMDB's retry policy separately from Next.js concerns so it can be unit
 * tested with a mocked fetch implementation. It never throws user-facing
 * failures: callers can choose a stable local fallback instead.
 */
export async function requestTmdb<T>(url: string, dependencies: RequestDependencies = {}): Promise<{ data: T | null; reason: string | null }> {
  const fetchImplementation = dependencies.fetchImplementation ?? fetch;
  const wait = dependencies.wait ?? defaultWait;
  let reason = "network error";

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetchImplementation(url, { signal: controller.signal });
      if (response.ok) return { data: await response.json() as T, reason: null };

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

  return { data: null, reason };
}
