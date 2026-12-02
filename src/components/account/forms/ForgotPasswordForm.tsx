"use client";

import Link from "next/link";
import { resetPasswordAction } from "@/lib/auth/actions";
import { accountHref } from "@/lib/auth/safe-next";
import { checkField, PASSWORD_RULE } from "@/lib/validation/auth";
import { FormError, PasswordField, SubmitButton, TextField } from "./fields";
import { RecoveryCode } from "./RecoveryCode";
import { useAuthForm } from "./useAuthForm";

/** Forgot password, without email: your email plus your recovery code lets you choose a new password. */
export function ForgotPasswordForm({ next }: { next: string }) {
  const { state, formAction, pending, formRef, errorRef } = useAuthForm(resetPasswordAction);
  if (state.recoveryCode) {
    return (
      <div className="grid gap-4">
        <p role="status" className="text-ink">Your password is changed and you are signed in. The old code no longer works, so here is a new one.</p>
        <RecoveryCode code={state.recoveryCode} next={state.redirectTo ?? next} />
      </div>
    );
  }
  return (
    <div>
      <form ref={formRef} action={formAction} noValidate className="grid gap-1">
        <input type="hidden" name="next" value={next} />
        <TextField name="email" label="Email" type="email" autoComplete="email" inputMode="email" required defaultValue={state.values?.email} serverError={state.fieldErrors?.email} check={(v) => checkField("email", v)} />
        <TextField name="code" label="Recovery code" autoComplete="off" autoCapitalize="characters" spellCheck={false} required maxLength={40} hint="The code you saved when you made the account." defaultValue={state.values?.code} serverError={state.fieldErrors?.code} check={(v) => checkField("code", v)} />
        <PasswordField name="password" label="New password" autoComplete="new-password" required hint={PASSWORD_RULE} serverError={state.fieldErrors?.password} check={(v) => checkField("password", v)} />
        <FormError ref={errorRef} message={state.error} />
        <SubmitButton pending={pending} pendingLabel="Checking…">Set new password</SubmitButton>
      </form>
      <p className="mt-4 border-t border-ink/10 pt-4 text-sm leading-relaxed text-ink-muted">
        Lost the code too? Nobody can recover that account. You can{" "}
        <Link href={accountHref("/sign-up", next)} className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">make a new one with another email</Link>
        , or{" "}
        <Link href={accountHref("/sign-in", next)} className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">go back to sign in</Link>.
      </p>
    </div>
  );
}
