"use server";

import { getStore } from "@/lib/db";
import { fieldErrorsFrom, resetSchema, signInSchema, signUpSchema } from "@/lib/validation/auth";
import { checkPassword, createAccount, resetWithRecoveryCode } from "./accounts.ts";
import { forgiveTries, tooManyTries } from "./guard";
import { safeNext } from "./safe-next";
import { signOutAllDevices, signOutHere, startSession } from "./session";
import type { AuthActionState } from "./types";

// Only async functions can be exported from a "use server" file. Next.js itself refuses an action
// posted from another website (it compares the Origin and Host headers).

function text(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** A failed try keeps what was typed (never the password) so the form is not wiped. */
function failed(formData: FormData, problem: Pick<AuthActionState, "error" | "fieldErrors">): AuthActionState {
  return { ...problem, values: { email: text(formData, "email"), displayName: text(formData, "displayName"), code: text(formData, "code") }, stamp: Date.now() };
}

export async function signInAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({ email: text(formData, "email"), password: text(formData, "password") });
  if (!parsed.success) return failed(formData, { fieldErrors: fieldErrorsFrom(parsed.error) });
  const { email, password } = parsed.data;
  const wait = await tooManyTries("signIn", email);
  if (wait) return failed(formData, { error: wait });

  const user = await checkPassword(getStore(), email, password);
  // One message for both cases, so nobody can use this form to learn who has an account.
  if (!user) return failed(formData, { error: "That email and password do not match." });

  forgiveTries("signIn", email);
  await startSession(user.id);
  return { redirectTo: safeNext(text(formData, "next")), stamp: Date.now() };
}

export async function signUpAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({ displayName: text(formData, "displayName"), email: text(formData, "email"), password: text(formData, "password") });
  if (!parsed.success) return failed(formData, { fieldErrors: fieldErrorsFrom(parsed.error) });
  const wait = await tooManyTries("signUp", parsed.data.email);
  if (wait) return failed(formData, { error: wait });

  const created = await createAccount(getStore(), parsed.data);
  if (!created) return failed(formData, { error: "There is already an account for that email on this computer. Sign in instead." });

  await startSession(created.user.id);
  // The code is shown once, here. It goes back in this reply only, never in an address or a log.
  return { recoveryCode: created.recoveryCode, redirectTo: safeNext(text(formData, "next")), stamp: Date.now() };
}

export async function resetPasswordAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = resetSchema.safeParse({ email: text(formData, "email"), code: text(formData, "code"), password: text(formData, "password") });
  if (!parsed.success) return failed(formData, { fieldErrors: fieldErrorsFrom(parsed.error) });
  const { email, code, password } = parsed.data;
  const wait = await tooManyTries("reset", email);
  if (wait) return failed(formData, { error: wait });

  const reset = await resetWithRecoveryCode(getStore(), email, code, password);
  if (!reset) return failed(formData, { error: "That email and recovery code do not match." });

  forgiveTries("reset", email);
  forgiveTries("signIn", email);
  await startSession(reset.user.id);
  return { recoveryCode: reset.recoveryCode, redirectTo: safeNext(text(formData, "next")), stamp: Date.now() };
}

export async function signOutAction(): Promise<void> {
  await signOutHere();
}

export async function signOutEverywhereAction(): Promise<void> {
  await signOutAllDevices();
}
