"use client";

import Link from "next/link";
import { signUpAction } from "@/lib/auth/actions";
import { accountHref } from "@/lib/auth/safe-next";
import { checkField } from "@/lib/validation/auth";
import { FormError, PasswordField, SubmitButton, TextField } from "./fields";
import { useAuthForm } from "./useAuthForm";

export function SignUpForm({ next }: { next: string }) {
  const { state, formAction, pending, formRef, errorRef } = useAuthForm(signUpAction);
  return (
    <div>
      <form ref={formRef} action={formAction} noValidate className="grid gap-1">
        <input type="hidden" name="next" value={next} />
        <TextField name="displayName" label="What should we call you?" autoComplete="name" required maxLength={80} defaultValue={state.values?.displayName} serverError={state.fieldErrors?.displayName} check={(v) => checkField("displayName", v)} />
        <TextField name="email" label="Email" type="email" autoComplete="email" inputMode="email" required defaultValue={state.values?.email} serverError={state.fieldErrors?.email} check={(v) => checkField("email", v)} />
        <PasswordField name="password" label="Password" autoComplete="new-password" required hint="At least 8 characters." serverError={state.fieldErrors?.password} check={(v) => checkField("password", v)} />
        <FormError ref={errorRef} message={state.error} />
        <SubmitButton pending={pending} pendingLabel="Creating your account…">Create account</SubmitButton>
      </form>
      <p className="mt-4 border-t border-ink/10 pt-4 text-sm text-ink-muted">
        Already have an account?{" "}
        <Link href={accountHref("/sign-in", next)} className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">Sign in</Link>
      </p>
    </div>
  );
}
