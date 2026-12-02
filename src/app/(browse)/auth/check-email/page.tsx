import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AccountsNotSetUp, AuthShell, AuthShellSkeleton } from "@/components/account/AuthShell";
import { ResendButton } from "@/components/account/ResendButton";
import { safeNext } from "@/lib/auth/safe-next";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { emailSchema } from "@/lib/validation/auth";

export const metadata: Metadata = {
  title: "Check your email",
  description: "We sent you a link. Open it to continue.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ kind?: string; email?: string; next?: string }> };

const COPY = {
  signup: { kicker: "Almost in", title: "Check your email", lede: "We sent a link to confirm your account.", back: "/sign-up", backLabel: "Use a different email" },
  magic: { kicker: "Your key is in the post", title: "Check your email", lede: "We sent you a one-time sign-in link.", back: "/sign-in", backLabel: "Use a different email" },
  reset: { kicker: "Reset on its way", title: "Check your email", lede: "If that address has an account, a reset link is on its way.", back: "/forgot-password", backLabel: "Use a different email" },
} as const;

export default function CheckEmailPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<AuthShellSkeleton title="Check your email" />}>
      <CheckEmailContent searchParams={searchParams} />
    </Suspense>
  );
}

async function CheckEmailContent({ searchParams }: Props) {
  if (!isSupabaseConfigured()) return <AccountsNotSetUp />;
  const query = await searchParams;
  const kind = query.kind === "magic" || query.kind === "reset" ? query.kind : "signup";
  const email = emailSchema.safeParse(query.email);
  const next = safeNext(query.next);
  const copy = COPY[kind];

  return (
    <AuthShell kicker={copy.kicker} title={copy.title} lede={copy.lede}>
      <div className="grid gap-5 text-ink/90">
        {email.success && <p className="break-all rounded-sm bg-midnight/60 px-4 py-3 font-medium text-ink ring-1 ring-ink/15">{email.data}</p>}
        <ol className="grid list-decimal gap-2 pl-5 text-sm leading-relaxed">
          <li>Open the email from NetKahani (look in spam if it is not in your inbox).</li>
          <li>Click the link inside. {kind === "magic" && "Open it in this same browser."}</li>
          <li>{kind === "signup" ? "You will land back here, signed in." : kind === "reset" ? "You will choose a new password." : "You will be signed in."}</li>
        </ol>
        {email.success ? <ResendButton kind={kind} email={email.data} next={next} /> : null}
        <p className="text-sm text-ink-muted">
          Wrong address?{" "}
          <Link href={copy.back} className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">{copy.backLabel}</Link>
        </p>
      </div>
    </AuthShell>
  );
}
