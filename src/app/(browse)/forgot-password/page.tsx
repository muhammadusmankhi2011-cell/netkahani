import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell, AuthShellSkeleton } from "@/components/account/AuthShell";
import { ForgotPasswordForm } from "@/components/account/forms/ForgotPasswordForm";
import { safeNext } from "@/lib/auth/safe-next";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Use your recovery code to choose a new NetKahani password.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default function ForgotPasswordPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<AuthShellSkeleton title="Reset your password" />}>
      <ForgotPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ForgotPasswordContent({ searchParams }: Props) {
  const query = await searchParams;
  const next = safeNext(Array.isArray(query.next) ? query.next[0] : query.next);
  return (
    <AuthShell kicker="Lost the key?" title="Reset your password" lede="No email is sent: NetKahani runs only on this computer. Use your recovery code instead.">
      <ForgotPasswordForm next={next} />
    </AuthShell>
  );
}
