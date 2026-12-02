"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { AuthActionState } from "@/lib/auth/types";
import { useAccount } from "@/components/account/AccountProvider";

type Action = (previous: AuthActionState, formData: FormData) => Promise<AuthActionState>;

/**
 * Wraps a server action for a form: tracks pending, moves focus to the first problem (or to the
 * error message) after each try, and on success refreshes the account and goes where the action said.
 * When the answer carries a recovery code, it stays put so the person can save it first.
 */
export function useAuthForm(action: Action) {
  const router = useRouter();
  const { refresh } = useAccount();
  const [state, formAction, pending] = useActionState(action, {} as AuthActionState);
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!state.stamp) return;
    if (state.recoveryCode) {
      void refresh();
      return;
    }
    if (state.redirectTo) {
      void refresh().then(() => router.push(state.redirectTo!));
      return;
    }
    if (state.fieldErrors && Object.keys(state.fieldErrors).length > 0) {
      // The field's own error is set by the next render; wait one frame, then focus the first invalid field.
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
    } else if (state.error) {
      requestAnimationFrame(() => errorRef.current?.focus());
    }
  }, [state, refresh, router]);

  return { state, formAction, pending, formRef, errorRef };
}
