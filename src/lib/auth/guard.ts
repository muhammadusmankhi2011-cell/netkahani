import "server-only";

import { headers } from "next/headers";
import { createRateLimiter, LIMITS } from "./rate-limit.ts";

const shared = globalThis as typeof globalThis & { netkahaniLimiter?: ReturnType<typeof createRateLimiter> };
const limiter = () => (shared.netkahaniLimiter ??= createRateLimiter());

type Kind = "signIn" | "signUp" | "reset";

/**
 * Counts one try against both the email and the address it came from. Returns a sentence to show when
 * there have been too many, or null to carry on. (The address header can be faked by a script, which is
 * why the per-email limit is the one that really protects an account.)
 */
export async function tooManyTries(kind: Kind, email: string): Promise<string | null> {
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "this-computer";
  const checks = [limiter().take(`${kind}Email:${email}`, LIMITS[`${kind}Email`]), limiter().take(`${kind}Ip:${address}`, LIMITS[`${kind}Ip`])];
  const blocked = checks.filter((check) => !check.allowed);
  if (blocked.length === 0) return null;
  const minutes = Math.max(1, Math.ceil(Math.max(...blocked.map((check) => check.retryAfterSeconds)) / 60));
  return `Too many tries. Wait ${minutes} ${minutes === 1 ? "minute" : "minutes"}, then try again.`;
}

export function forgiveTries(kind: Kind, email: string): void {
  limiter().clear(`${kind}Email:${email}`);
}
