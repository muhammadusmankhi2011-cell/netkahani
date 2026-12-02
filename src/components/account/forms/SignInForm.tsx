"use client";

import { useState } from "react";
import Link from "next/link";
import { MailIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { forgotLink } from "./links";
import { sendMagicLinkAction, signInAction } from "@/lib/auth/actions";
import { accountHref } from "@/lib/auth/safe-next";
import { checkField } from "@/lib/validation/auth";
import { FormError, PasswordField, SubmitButton, TextField } from "./fields";
import { useAuthForm } from "./useAuthForm";

/** Sign in with a password, or switch to a magic link (a one-time link by email). */
export function SignInForm({ next }: { next: string }) {
  const [mode, setMode] = useState<"password" | "link">("password");
  return (
    <div>
      {mode === "password" ? <PasswordForm next={next} /> : <MagicLinkForm next={next} />}
      <div className="mt-2 flex flex-col gap-1 border-t border-ink/10 pt-4 text-sm">
        <Button type="button" variant="link" className="h-11 justify-start px-0" onClick={() => setMode(mode === "password" ? "link" : "password")}>
          <MailIcon aria-hidden="true" className="size-4" />
          {mode === "password" ? "Email me a sign-in link instead" : "Use my password instead"}
        </Button>
        <p className="text-ink-muted">
          New here?{" "}
          <Link href={accountHref("/sign-up", next)} className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

function PasswordForm({ next }: { next: string }) {
  const { state, formAction, pending, formRef, errorRef } = useAuthForm(signInAction);
  return (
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
  );
}

function MagicLinkForm({ next }: { next: string }) {
  const { state, formAction, pending, formRef, errorRef } = useAuthForm(sendMagicLinkAction);
  return (
    <form ref={formRef} action={formAction} noValidate className="grid gap-1">
      <input type="hidden" name="next" value={next} />
      <p className="mb-3 text-sm leading-relaxed text-ink-muted">We will email you a one-time link. Open it in this same browser and you are signed in, no password needed.</p>
      <TextField name="email" label="Email" type="email" autoComplete="email" inputMode="email" required defaultValue={state.values?.email} serverError={state.fieldErrors?.email} check={(v) => checkField("email", v)} />
      <FormError ref={errorRef} message={state.error} />
      <SubmitButton pending={pending} pendingLabel="Sending…">Email me a link</SubmitButton>
    </form>
  );
}
