import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell, AuthShellSkeleton } from "@/components/account/AuthShell";
import { SignInForm } from "@/components/account/forms/SignInForm";
import { safeNext } from "@/lib/auth/safe-next";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to save official trailers to your NetKahani My List.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default function SignInPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<AuthShellSkeleton title="Welcome back" />}>
      <SignInContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SignInContent({ searchParams }: Props) {
  const query = await searchParams;
  const next = safeNext(Array.isArray(query.next) ? query.next[0] : query.next);
  return (
    <AuthShell kicker="Members' entrance" title="Welcome back" lede="Sign in to see your My List.">
      <SignInForm next={next} />
    </AuthShell>
  );
}
