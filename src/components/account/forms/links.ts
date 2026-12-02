import { safeNext } from "@/lib/auth/safe-next";

export function forgotLink(next: string): string {
  const target = safeNext(next, "");
  return target ? `/forgot-password?next=${encodeURIComponent(target)}` : "/forgot-password";
}
