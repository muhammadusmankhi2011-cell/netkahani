import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, AuthShellSkeleton } from "@/components/account/AuthShell";
import { Button } from "@/components/ui/button";
import { accountHref, safeNext } from "@/lib/auth/safe-next";

export const metadata: Metadata = {
  title: "That link did not work",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ reason?: string; next?: string }> };

export default function AuthErrorPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<AuthShellSkeleton title="That link did not work" />}>
      <AuthErrorContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AuthErrorContent({ searchParams }: Props) {
  const query = await searchParams;
  const next = safeNext(query.next);
  const expired = query.reason === "expired";
  return (
    <AuthShell kicker="Hmm" title="That link did not work" lede={expired ? "It has expired. Email links only work for a short while." : "It may have been used already, or opened in a different browser than the one you asked from."}>
      <div className="grid gap-4">
        <ul className="grid list-disc gap-1.5 pl-5 text-sm leading-relaxed text-ink/85">
          <li>Ask for a fresh link and open it in the same browser.</li>
          <li>If you were resetting a password, use &ldquo;Forgot password&rdquo; again.</li>
          <li>If you already confirmed your email, just sign in.</li>
        </ul>
        <Button asChild className="w-full">
          <Link href={accountHref("/sign-in", next)}>Back to sign in</Link>
        </Button>
        <Button asChild variant="ghost" className="w-full">
          <Link href="/forgot-password">Forgot password</Link>
        </Button>
      </div>
    </AuthShell>
  );
}
