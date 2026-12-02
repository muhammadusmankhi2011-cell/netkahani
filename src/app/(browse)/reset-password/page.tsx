import type { Metadata } from "next";
import { AccountsNotSetUp, AuthShell } from "@/components/account/AuthShell";
import { NewPasswordForm } from "@/components/account/forms/PasswordResetForms";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Choose a new password",
  description: "Choose a new password for your NetKahani account.",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  if (!isSupabaseConfigured()) return <AccountsNotSetUp />;
  return (
    <AuthShell kicker="Almost there" title="Choose a new password" lede="Pick something you have not used before.">
      <NewPasswordForm />
    </AuthShell>
  );
}
