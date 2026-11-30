/** Returns API data when present and a stable local substitute when it is not. */
export function withFallback<T>(value: T | null | undefined, fallback: T): T {
  return value ?? fallback;
}
