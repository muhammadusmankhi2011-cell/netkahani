"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getSiteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";

export type AuthActionState = {
  error?: string;
  notice?: string;
  values?: { email?: string; displayName?: string };
};

const emailSchema = z.string().trim().email("Enter a valid email address.").max(254);
const passwordSchema = z.string().min(8, "Use at least 8 characters.").max(128);
const credentialsSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});
const signupSchema = credentialsSchema.extend({
  displayName: z.string().trim().min(1, "Enter a display name.").max(80),
});

function unavailable(): AuthActionState {
  return { error: "Accounts are not set up yet. Add the Supabase URL and publishable key to .env.local first." };
}

function messageFor(error: { message: string }): string {
  // Provider messages can be technical or reveal account details. The UI keeps
  // the useful guidance without echoing sensitive implementation information.
  if (/invalid login credentials/i.test(error.message)) return "Email or password is incorrect.";
  if (/email not confirmed/i.test(error.message)) return "Check your inbox and confirm your email first.";
  if (/rate limit/i.test(error.message)) return "Please wait a moment before trying again.";
  return "That did not work. Please try again.";
}

function values(formData: FormData): AuthActionState["values"] {
  const email = formData.get("email");
  const displayName = formData.get("displayName");
  return {
    email: typeof email === "string" ? email : undefined,
    displayName: typeof displayName === "string" ? displayName : undefined,
  };
}

async function addProfile(client: NonNullable<Awaited<ReturnType<typeof createClient>>>, userId: string, displayName: string | undefined) {
  const name = displayName?.trim() || null;
  const { error } = await client.from("profiles").upsert(
    { id: userId, display_name: name },
    { onConflict: "id", ignoreDuplicates: true },
  );

  // A profile is optional account metadata. Authentication should still succeed
  // if a project has not yet applied the database migrations.
  if (error) console.warn("Could not create the optional profile row.");
}

export async function signInAction(_previousState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = credentialsSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details.", values: values(formData) };

  const client = await createClient();
  if (!client) return unavailable();

  const { data, error } = await client.auth.signInWithPassword(parsed.data);
  if (error) return { error: messageFor(error), values: values(formData) };

  await addProfile(client, data.user.id, typeof data.user.user_metadata.display_name === "string" ? data.user.user_metadata.display_name : undefined);
  redirect("/my-list");
}

export async function signUpAction(_previousState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = signupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    displayName: formData.get("displayName"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details.", values: values(formData) };

  const client = await createClient();
  if (!client) return unavailable();

  const callbackUrl = new URL("/auth/confirm", getSiteUrl());
  callbackUrl.searchParams.set("next", "/my-list");
  const { data, error } = await client.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: callbackUrl.toString(),
      data: { display_name: parsed.data.displayName },
    },
  });
  if (error) return { error: messageFor(error), values: values(formData) };

  if (data.user && data.session) await addProfile(client, data.user.id, parsed.data.displayName);
  return { notice: "Check your inbox to confirm your account, then sign in.", values: { email: parsed.data.email } };
}

export async function sendMagicLinkAction(_previousState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Enter a valid email address.", values: values(formData) };

  const client = await createClient();
  if (!client) return unavailable();

  const callbackUrl = new URL("/auth/confirm", getSiteUrl());
  callbackUrl.searchParams.set("next", "/my-list");
  const { error } = await client.auth.signInWithOtp({
    email: parsed.data,
    options: { emailRedirectTo: callbackUrl.toString(), shouldCreateUser: false },
  });
  if (error) return { error: messageFor(error), values: values(formData) };

  return { notice: "If that email has an account, a sign-in link is on its way.", values: { email: parsed.data } };
}

export async function signOutAction(): Promise<void> {
  const client = await createClient();
  if (client) await client.auth.signOut();
  redirect("/signin");
}
