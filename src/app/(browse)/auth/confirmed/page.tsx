import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, AuthShellSkeleton } from "@/components/account/AuthShell";
import { Button } from "@/components/ui/button";
import { safeNext } from "@/lib/auth/safe-next";

export const metadata: Metadata = {
  title: "Email confirmed",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ next?: string }> };

export default function ConfirmedPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<AuthShellSkeleton title="You are in" />}>
      <ConfirmedContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ConfirmedContent({ searchParams }: Props) {
  const next = safeNext((await searchParams).next);
  return (
    <AuthShell kicker="Welcome" title="Email confirmed. You are in." lede="Your account is ready and you are signed in. Your My List is waiting.">
      <div className="grid gap-3">
        <Button asChild className="w-full">
          <Link href={next}>{next === "/my-list" ? "Open My List" : "Continue"}</Link>
        </Button>
        <Button asChild variant="ghost" className="w-full">
          <Link href="/">Browse trailers</Link>
        </Button>
      </div>
    </AuthShell>
  );
}
