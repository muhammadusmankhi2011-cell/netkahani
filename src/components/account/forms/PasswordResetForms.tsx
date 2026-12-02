"use client";

import Link from "next/link";
import { forgotPasswordAction, updatePasswordAction } from "@/lib/auth/actions";
import { checkField } from "@/lib/validation/auth";
import { useAccount } from "@/components/account/AccountProvider";
import { FormError, PasswordField, SubmitButton, TextField } from "./fields";
import { useAuthForm } from "./useAuthForm";

/** Step 1 of "forgot password": ask for the email, we send a link. */
export function ForgotPasswordForm() {
  const { state, formAction, pending, formRef, errorRef } = useAuthForm(forgotPasswordAction);
  return (
    <div>
      <form ref={formRef} action={formAction} noValidate className="grid gap-1">
        <p className="mb-3 text-sm leading-relaxed text-ink-muted">Type the email you signed up with. If there is an account, we will send a link to choose a new password.</p>
        <TextField name="email" label="Email" type="email" autoComplete="email" inputMode="email" required defaultValue={state.values?.email} serverError={state.fieldErrors?.email} check={(v) => checkField("email", v)} />
        <FormError ref={errorRef} message={state.error} />
        <SubmitButton pending={pending} pendingLabel="Sending…">Send reset link</SubmitButton>
      </form>
      <p className="mt-4 border-t border-ink/10 pt-4 text-sm text-ink-muted">
        Remembered it?{" "}
        <Link href="/sign-in" className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">Back to sign in</Link>
      </p>
    </div>
  );
}

/**
 * Step 2: the reset link signed the person in (see /auth/callback), so here they only choose
 * the new password. With no session (an old or already-used link) we say so and offer a new link.
 */
export function NewPasswordForm() {
  const { status } = useAccount();
  const { state, formAction, pending, formRef, errorRef } = useAuthForm(updatePasswordAction);

  if (status === "loading") return <div aria-hidden="true" className="nk-skeleton h-72 rounded-sm" />;
  if (status !== "signed-in") {
    return (
      <div role="status" className="grid gap-4">
        <p className="text-ink/90">This reset link has expired or was already used.</p>
        <Link href="/forgot-password" className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">Ask for a new link</Link>
      </div>
    );
  }
  return (
    <form ref={formRef} action={formAction} noValidate className="grid gap-1">
      <PasswordField name="password" label="New password" autoComplete="new-password" required hint="At least 8 characters." serverError={state.fieldErrors?.password} check={(v) => checkField("password", v)} />
      <PasswordField name="confirm" label="Type it again" autoComplete="new-password" required serverError={state.fieldErrors?.confirm} />
      <FormError ref={errorRef} message={state.error} />
      <SubmitButton pending={pending} pendingLabel="Saving…">Save new password</SubmitButton>
    </form>
  );
}
