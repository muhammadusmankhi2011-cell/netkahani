"use client";

import Link from "next/link";
import { RedirectIfSignedIn } from "@/components/account/RedirectIfSignedIn";
import { signInAction } from "@/lib/auth/actions";
import { accountHref } from "@/lib/auth/safe-next";
import { checkField } from "@/lib/validation/auth";
import { FormError, PasswordField, SubmitButton, TextField } from "./fields";
import { forgotLink } from "./links";
import { useAuthForm } from "./useAuthForm";

export function SignInForm({ next }: { next: string }) {
  const { state, formAction, pending, formRef, errorRef } = useAuthForm(signInAction);
  return (
    <div>
      <RedirectIfSignedIn next={next} />
      <form ref={formRef} action={formAction} noValidate className="grid gap-1">
        <input type="hidden" name="next" value={next} />
        <TextField name="email" label="Email" type="email" autoComplete="email" inputMode="email" required defaultValue={state.values?.email} serverError={state.fieldErrors?.email} check={(v) => checkField("email", v)} />
        <PasswordField
          name="password"
          label="Password"
          autoComplete="current-password"
          required
          serverError={state.fieldErrors?.password}
          check={(v) => checkField("signInPassword", v)}
          aside={<Link href={forgotLink(next)} className="text-sm text-ink-muted underline decoration-ink/30 underline-offset-4 hover:text-ink hover:decoration-ink">Forgot password?</Link>}
        />
        <FormError ref={errorRef} message={state.error} />
        <SubmitButton pending={pending} pendingLabel="Signing in…">Sign in</SubmitButton>
      </form>
      <p className="mt-4 border-t border-ink/10 pt-4 text-sm text-ink-muted">
        New here?{" "}
        <Link href={accountHref("/sign-up", next)} className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">Create an account</Link>
      </p>
    </div>
  );
}
