import type { Metadata } from "next";
import { AccountsNotSetUp, AuthShell } from "@/components/account/AuthShell";
import { ForgotPasswordForm } from "@/components/account/forms/PasswordResetForms";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Get a link by email to choose a new NetKahani password.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  if (!isSupabaseConfigured()) return <AccountsNotSetUp />;
  return (
    <AuthShell kicker="Lost the key?" title="Reset your password" lede="It happens to everyone. We will email you a link.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
