import { Suspense } from "react";
import type { Metadata } from "next";
import { AccountsNotSetUp, AuthShell, AuthShellSkeleton } from "@/components/account/AuthShell";
import { RedirectIfSignedIn } from "@/components/account/RedirectIfSignedIn";
import { SignUpForm } from "@/components/account/forms/SignUpForm";
import { safeNext } from "@/lib/auth/safe-next";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a free NetKahani account to keep a My List of trailers.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default function SignUpPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<AuthShellSkeleton title="Start your list" />}>
      <SignUpContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SignUpContent({ searchParams }: Props) {
  if (!isSupabaseConfigured()) return <AccountsNotSetUp />;
  const query = await searchParams;
  const next = safeNext(Array.isArray(query.next) ? query.next[0] : query.next);
  return (
    <AuthShell kicker="Admit one" title="Start your list" lede="A free account lets you save trailers to watch later. No payment, ever.">
      <RedirectIfSignedIn next={next} />
      <SignUpForm next={next} />
    </AuthShell>
  );
}
