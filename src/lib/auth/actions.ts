"use server";

import type { AuthActionState } from "@/lib/auth/types";
import { friendlyAuthError } from "@/lib/auth/errors";
import { safeNext } from "@/lib/auth/safe-next";
import { getSiteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";
import { emailOnlySchema, fieldErrorsFrom, newPasswordSchema, signInSchema, signUpSchema } from "@/lib/validation/auth";

// Only async functions can be exported from a "use server" file, so the schemas
// and messages live in their own files (lib/validation/auth.ts, lib/auth/errors.ts).

const NOT_SET_UP = "Accounts are not set up yet. The README explains how to connect Supabase.";

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function typed(formData: FormData): AuthActionState["values"] {
  return { email: text(formData, "email"), displayName: text(formData, "displayName") };
}

/** A link that comes back to our /auth/callback, carrying where to go next. */
function callbackUrl(next: string, flow: "signup" | "magic" | "recovery"): string {
  const url = new URL("/auth/callback", getSiteUrl());
  url.searchParams.set("next", next);
  url.searchParams.set("flow", flow);
  return url.toString();
}

function checkEmailPath(kind: "signup" | "magic" | "reset", email: string, next: string): string {
  return `/auth/check-email?${new URLSearchParams({ kind, email, next }).toString()}`;
}

const stamp = () => Date.now();

export async function signInAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const next = safeNext(text(formData, "next"));
  const parsed = signInSchema.safeParse({ email: text(formData, "email"), password: text(formData, "password") });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error), values: typed(formData), stamp: stamp() };

  const client = await createClient();
  if (!client) return { error: NOT_SET_UP, values: typed(formData), stamp: stamp() };

  const { data, error } = await client.auth.signInWithPassword(parsed.data);
  if (error) return { error: friendlyAuthError(error), values: typed(formData), stamp: stamp() };

  await ensureProfile(client, data.user.id, data.user.user_metadata?.display_name);
  return { redirectTo: next, stamp: stamp() };
}

export async function signUpAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const next = safeNext(text(formData, "next"));
  const parsed = signUpSchema.safeParse({ displayName: text(formData, "displayName"), email: text(formData, "email"), password: text(formData, "password") });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error), values: typed(formData), stamp: stamp() };

  const client = await createClient();
  if (!client) return { error: NOT_SET_UP, values: typed(formData), stamp: stamp() };

  const { data, error } = await client.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: callbackUrl(next, "signup"), data: { display_name: parsed.data.displayName } },
  });
  if (error) return { error: friendlyAuthError(error), values: typed(formData), stamp: stamp() };

  // With email confirmation on, Supabase answers an already-registered address with a user
  // that has no identities (so it does not leak who has an account). We say it kindly.
  if (data.user && data.user.identities?.length === 0) {
    return { error: friendlyAuthError({ code: "user_already_exists" }), values: typed(formData), stamp: stamp() };
  }
  // Confirmation is off (local testing): the person is already signed in.
  if (data.session && data.user) {
    await ensureProfile(client, data.user.id, parsed.data.displayName);
    return { redirectTo: next, stamp: stamp() };
  }
  return { redirectTo: checkEmailPath("signup", parsed.data.email, next), stamp: stamp() };
}

export async function sendMagicLinkAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const next = safeNext(text(formData, "next"));
  const parsed = emailOnlySchema.safeParse({ email: text(formData, "email") });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error), values: typed(formData), stamp: stamp() };

  const client = await createClient();
  if (!client) return { error: NOT_SET_UP, values: typed(formData), stamp: stamp() };

  const { error } = await client.auth.signInWithOtp({
    email: parsed.data.email,
    // Magic links sign existing people in; creating accounts goes through Create account.
    options: { emailRedirectTo: callbackUrl(next, "magic"), shouldCreateUser: false },
  });
  // "Signups not allowed for otp" is what an unknown email gets. Treat it like success so nobody can probe for accounts.
  if (error && error.code !== "otp_disabled" && !/signups? not allowed/i.test(error.message)) {
    return { error: friendlyAuthError(error), values: typed(formData), stamp: stamp() };
  }
  return { redirectTo: checkEmailPath("magic", parsed.data.email, next), stamp: stamp() };
}

export async function forgotPasswordAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = emailOnlySchema.safeParse({ email: text(formData, "email") });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error), values: typed(formData), stamp: stamp() };

  const client = await createClient();
  if (!client) return { error: NOT_SET_UP, values: typed(formData), stamp: stamp() };

  const { error } = await client.auth.resetPasswordForEmail(parsed.data.email, { redirectTo: callbackUrl("/reset-password", "recovery") });
  if (error) return { error: friendlyAuthError(error), values: typed(formData), stamp: stamp() };
  // Same answer whether or not the address has an account.
  return { redirectTo: checkEmailPath("reset", parsed.data.email, "/my-list"), stamp: stamp() };
}

/** The "Send it again" button on the check-your-email page. Same quiet answer for every address. */
export async function resendEmailAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const next = safeNext(text(formData, "next"));
  const kind = text(formData, "kind");
  const parsed = emailOnlySchema.safeParse({ email: text(formData, "email") });
  if (!parsed.success) return { error: "That email address looks wrong. Go back and try again.", stamp: stamp() };

  const client = await createClient();
  if (!client) return { error: NOT_SET_UP, stamp: stamp() };

  const { error } =
    kind === "signup"
      ? await client.auth.resend({ type: "signup", email: parsed.data.email, options: { emailRedirectTo: callbackUrl(next, "signup") } })
      : kind === "reset"
        ? await client.auth.resetPasswordForEmail(parsed.data.email, { redirectTo: callbackUrl("/reset-password", "recovery") })
        : await client.auth.signInWithOtp({ email: parsed.data.email, options: { emailRedirectTo: callbackUrl(next, "magic"), shouldCreateUser: false } });
  if (error && error.code !== "otp_disabled" && !/signups? not allowed/i.test(error.message)) return { error: friendlyAuthError(error), stamp: stamp() };
  return { notice: "Sent again. Give it a minute, and check your spam folder too.", stamp: stamp() };
}

export async function updatePasswordAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = newPasswordSchema.safeParse({ password: text(formData, "password") });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error), stamp: stamp() };
  if (text(formData, "confirm") !== parsed.data.password) {
    return { fieldErrors: { confirm: "The two passwords do not match." }, stamp: stamp() };
  }

  const client = await createClient();
  if (!client) return { error: NOT_SET_UP, stamp: stamp() };

  // The recovery link signed the person in; without that session there is nothing to update.
  const { data: current } = await client.auth.getUser();
  if (!current.user) return { error: friendlyAuthError({ code: "session_not_found" }), stamp: stamp() };

  const { error } = await client.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: friendlyAuthError(error), stamp: stamp() };
  return { redirectTo: "/my-list", stamp: stamp() };
}

export async function signOutAction(): Promise<void> {
  const client = await createClient();
  if (client) await client.auth.signOut();
}

/** The profile row is optional extra info: signing in must still work before the migrations are run. */
async function ensureProfile(client: NonNullable<Awaited<ReturnType<typeof createClient>>>, userId: string, displayName: unknown) {
  const name = typeof displayName === "string" && displayName.trim() ? displayName.trim() : null;
  const { error } = await client.from("profiles").upsert({ id: userId, display_name: name }, { onConflict: "id", ignoreDuplicates: true });
  if (error) console.warn("Could not create the optional profile row (have the migrations been run?).");
}
