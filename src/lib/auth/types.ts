import type { FieldErrors } from "@/lib/validation/auth";

/** What every account form action hands back to its form. */
export type AuthActionState = {
  /** A problem with the whole form (wrong password, rate limit...). */
  error?: string;
  /** A problem with one field, shown under it. */
  fieldErrors?: FieldErrors;
  /** A new one-time recovery code to show before moving on. */
  recoveryCode?: string;
  /** Success that moves on: the form refreshes the account, then goes here. */
  redirectTo?: string;
  /** What the person typed, so a failed try does not wipe the form (React 19 clears forms after an action). */
  values?: { email?: string; displayName?: string; code?: string };
  /** Changes on every result so the form can move focus even when the message text is the same. */
  stamp?: number;
};
