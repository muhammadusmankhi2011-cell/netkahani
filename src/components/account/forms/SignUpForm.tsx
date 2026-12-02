"use client";

import Link from "next/link";
import { RedirectIfSignedIn } from "@/components/account/RedirectIfSignedIn";
import { signUpAction } from "@/lib/auth/actions";
import { accountHref } from "@/lib/auth/safe-next";
import { checkField, PASSWORD_RULE } from "@/lib/validation/auth";
import { FormError, PasswordField, SubmitButton, TextField } from "./fields";
import { RecoveryCode } from "./RecoveryCode";
import { useAuthForm } from "./useAuthForm";

export function SignUpForm({ next }: { next: string }) {
  const { state, formAction, pending, formRef, errorRef } = useAuthForm(signUpAction);
  // The new account is already signed in here, so nothing may redirect until the code is saved.
  if (state.recoveryCode) return <RecoveryCode code={state.recoveryCode} next={state.redirectTo ?? next} />;
  return (
    <div>
      <RedirectIfSignedIn next={next} />
      <form ref={formRef} action={formAction} noValidate className="grid gap-1">
        <input type="hidden" name="next" value={next} />
        <TextField name="displayName" label="What should we call you?" autoComplete="name" required maxLength={80} defaultValue={state.values?.displayName} serverError={state.fieldErrors?.displayName} check={(v) => checkField("displayName", v)} />
        <TextField name="email" label="Email" type="email" autoComplete="email" inputMode="email" required hint="Only a name to sign in with. Nothing is ever sent to it." defaultValue={state.values?.email} serverError={state.fieldErrors?.email} check={(v) => checkField("email", v)} />
        <PasswordField name="password" label="Password" autoComplete="new-password" required hint={PASSWORD_RULE} serverError={state.fieldErrors?.password} check={(v) => checkField("password", v)} />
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
