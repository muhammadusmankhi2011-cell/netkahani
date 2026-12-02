"use client";

import { useActionState } from "react";
import {
  sendMagicLinkAction,
  signInAction,
  signUpAction,
  type AuthActionState,
} from "@/lib/auth/actions";

const initialState: AuthActionState = {};

function FormMessage({ state }: { state: AuthActionState }) {
  if (state.error) return <p className="auth-form-message" role="alert">{state.error}</p>;
  if (state.notice) return <p className="auth-form-message" role="status">{state.notice}</p>;
  return null;
}

export function AuthForm() {
  const [signInState, signIn] = useActionState(signInAction, initialState);
  const [signUpState, signUp] = useActionState(signUpAction, initialState);
  const [magicState, sendMagicLink] = useActionState(sendMagicLinkAction, initialState);

  return (
    <div className="auth-forms">
      <form action={signIn} className="auth-form">
        <h2>Sign in</h2>
        <label htmlFor="sign-in-email">Email</label>
        <input id="sign-in-email" name="email" type="email" autoComplete="email" defaultValue={signInState.values?.email} required />
        <label htmlFor="sign-in-password">Password</label>
        <input id="sign-in-password" name="password" type="password" autoComplete="current-password" required />
        <FormMessage state={signInState} />
        <button type="submit">Sign in</button>
      </form>

      <form action={sendMagicLink} className="auth-form">
        <h2>Use a magic link</h2>
        <p>We will email a one-time sign-in link. It expires after one hour.</p>
        <label htmlFor="magic-email">Email</label>
        <input id="magic-email" name="email" type="email" autoComplete="email" defaultValue={magicState.values?.email} required />
        <FormMessage state={magicState} />
        <button type="submit">Email me a link</button>
      </form>

      <form action={signUp} className="auth-form">
        <h2>Create an account</h2>
        <label htmlFor="sign-up-name">Display name</label>
        <input id="sign-up-name" name="displayName" autoComplete="name" defaultValue={signUpState.values?.displayName} required />
        <label htmlFor="sign-up-email">Email</label>
        <input id="sign-up-email" name="email" type="email" autoComplete="email" defaultValue={signUpState.values?.email} required />
        <label htmlFor="sign-up-password">Password</label>
        <input id="sign-up-password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        <FormMessage state={signUpState} />
        <button type="submit">Create account</button>
      </form>
    </div>
  );
}
