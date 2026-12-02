import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { AuthForm } from "./AuthForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to save official trailers to your NetKahani My List.",
  robots: { index: false, follow: false },
};

export default async function SignInPage() {
  if (!isSupabaseConfigured()) {
    return (
      <section className="account-setup-state" aria-labelledby="accounts-heading">
        <h1 id="accounts-heading">Accounts are not set up yet</h1>
        <p>Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>, then restart the app.</p>
        <p>The README has a beginner-friendly Supabase setup guide. Browsing trailers works without an account.</p>
      </section>
    );
  }

  const { user } = await getCurrentUser();
  if (user) redirect("/my-list");

  return (
    <section className="auth-page" aria-labelledby="sign-in-heading">
      <h1 id="sign-in-heading">Save trailers to My List</h1>
      <p>Create an account, sign in with your password, or use a magic link.</p>
      <AuthForm />
    </section>
  );
}
