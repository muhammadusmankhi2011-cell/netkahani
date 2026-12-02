/** Turns a Supabase auth error into a short, kind sentence. Never echoes the provider's own wording. */
export type AuthErrorLike = { message?: string; status?: number; code?: string };

export function friendlyAuthError(error: AuthErrorLike): string {
  const message = error.message ?? "";
  const code = error.code ?? "";

  if (error.status === 429 || /rate_limit/.test(code) || /rate limit|too many|security purposes/i.test(message)) {
    return "Too many tries for now. Please wait a minute, then try again.";
  }
  if (code === "invalid_credentials" || /invalid login credentials/i.test(message)) return "That email and password do not match.";
  if (code === "email_not_confirmed" || /email not confirmed/i.test(message)) return "Please confirm your email first. The link is in the message we sent you.";
  if (code === "user_already_exists" || code === "email_exists" || /already (been )?registered|already exists/i.test(message)) return "There is already an account with that email. Try signing in instead.";
  if (code === "weak_password" || /password (is )?(too )?weak|should be at least/i.test(message)) return "Pick a stronger password: at least 8 characters, ideally with a number.";
  if (code === "same_password" || /different from the old password/i.test(message)) return "Choose a password you have not used on this account before.";
  if (code === "otp_expired" || code === "flow_state_expired" || code === "flow_state_not_found" || /expired|invalid.*(link|token)/i.test(message)) return "That link has expired or was already used. Ask for a new one.";
  if (code === "signup_disabled" || code === "email_provider_disabled") return "New sign-ups are switched off for this project right now.";
  if (code === "session_not_found" || code === "no_authorization" || /auth session missing/i.test(message)) return "Your session ended. Please sign in again.";
  if (/fetch failed|network|ECONN|ENOTFOUND/i.test(message)) return "We could not reach the account service. Check your connection and try again.";
  return "Something went wrong on our side. Please try again in a moment.";
}
