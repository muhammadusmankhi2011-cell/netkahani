import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/auth/safe-next";
import { createClient } from "@/lib/supabase/server";

const OTP_TYPES: EmailOtpType[] = ["signup", "invite", "magiclink", "recovery", "email_change", "email"];

/**
 * Where every email link lands (confirm account, magic link, reset password).
 * It swaps the one-time code in the link for a real session, then sends the
 * person on: a recovery link to the new-password page, a first confirmation to
 * a friendly "you are in" page, everything else straight to `next`.
 * A bad or used link goes to /auth/error, which explains what to do.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const next = safeNext(params.get("next"));
  const flow = params.get("flow");
  const problem = (reason: string) => {
    const url = new URL("/auth/error", request.url);
    url.searchParams.set("reason", reason);
    url.searchParams.set("next", next);
    return NextResponse.redirect(url);
  };

  if (params.get("error") || params.get("error_code")) {
    return problem(params.get("error_code") === "otp_expired" ? "expired" : "link");
  }

  const client = await createClient();
  if (!client) return NextResponse.redirect(new URL("/sign-in", request.url));

  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;

  let failed = true;
  if (code) {
    failed = Boolean((await client.auth.exchangeCodeForSession(code)).error);
  } else if (tokenHash && type && OTP_TYPES.includes(type)) {
    failed = Boolean((await client.auth.verifyOtp({ type, token_hash: tokenHash })).error);
  }
  // A link opened in a different browser than the one that asked for it has no matching
  // code verifier, so the exchange fails. The error page says so.
  if (failed) return problem("link");

  const destination =
    flow === "recovery" ? "/reset-password" : flow === "signup" ? `/auth/confirmed?next=${encodeURIComponent(next)}` : next;
  return NextResponse.redirect(new URL(destination, request.url));
}
