"use client";

import { useActionState, useEffect, useState } from "react";
import { resendEmailAction } from "@/lib/auth/actions";
import type { AuthActionState } from "@/lib/auth/types";
import { Button } from "@/components/ui/button";

const COOLDOWN_SECONDS = 60;

/**
 * "Send it again", kind to the email service's rate limits: after each send the button waits 60 seconds,
 * and says how long is left, so nobody hammers it.
 */
export function ResendButton({ kind, email, next }: { kind: "signup" | "magic" | "reset"; email: string; next: string }) {
  const [state, action, pending] = useActionState(resendEmailAction, {} as AuthActionState);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (!state.stamp) return;
    // Any answer (sent, or "too many tries") starts the wait.
    const timer = window.setTimeout(() => setWait(COOLDOWN_SECONDS), 0);
    return () => window.clearTimeout(timer);
  }, [state.stamp]);
  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setWait((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  const blocked = pending || wait > 0;
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="next" value={next} />
      <Button type="submit" variant="secondary" aria-busy={pending} aria-disabled={blocked || undefined} onClick={(event) => blocked && event.preventDefault()} className="w-full">
        {pending ? "Sending…" : wait > 0 ? `Send it again in ${wait}s` : "Send it again"}
      </Button>
      <div className="min-h-10 text-sm leading-5" role="status">
        {state.notice && <p className="text-ink/85">{state.notice}</p>}
        {state.error && <p role="alert" className="text-destructive">{state.error}</p>}
      </div>
    </form>
  );
}
