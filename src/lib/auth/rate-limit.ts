/**
 * Slows down guessing: at most `limit` tries per key in a time window. Kept in memory (restarting the
 * server clears it), which is enough for a site that runs on one computer.
 */
export type Rule = { limit: number; windowMs: number };

export function createRateLimiter(now: () => number = Date.now) {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return {
    /**
     * Counts one try. Counted BEFORE the password is checked, so a hundred tries sent at the same
     * moment cannot all slip through.
     */
    take(key: string, rule: Rule): { allowed: boolean; retryAfterSeconds: number } {
      const time = now();
      if (buckets.size > 5000) for (const [name, bucket] of buckets) if (bucket.resetAt <= time) buckets.delete(name);
      let bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= time) {
        bucket = { count: 0, resetAt: time + rule.windowMs };
        buckets.set(key, bucket);
      }
      bucket.count += 1;
      return { allowed: bucket.count <= rule.limit, retryAfterSeconds: Math.ceil((bucket.resetAt - time) / 1000) };
    },
    /** A successful sign-in forgives that email's earlier typos. */
    clear: (key: string) => void buckets.delete(key),
  };
}

const MINUTE = 60_000;

/** The limits. Per email stops guessing one account; per address is generous and stops floods. */
export const LIMITS = {
  signInEmail: { limit: 5, windowMs: 15 * MINUTE },
  signInIp: { limit: 100, windowMs: 15 * MINUTE },
  signUpEmail: { limit: 5, windowMs: 60 * MINUTE },
  signUpIp: { limit: 50, windowMs: 60 * MINUTE },
  resetEmail: { limit: 5, windowMs: 15 * MINUTE },
  resetIp: { limit: 50, windowMs: 15 * MINUTE },
} satisfies Record<string, Rule>;
