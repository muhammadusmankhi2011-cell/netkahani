import { z } from "zod";

/**
 * The sign-in rules, written once. The server actions use them as the real
 * check; the forms use the same functions to show a hint as soon as someone
 * leaves a field, so both always agree.
 */
export const emailSchema = z.string().trim().min(1, "Enter your email address.").email("That does not look like an email address.").max(254, "That email is too long.");
export const passwordSchema = z.string().min(8, "Use at least 8 characters.").max(128, "Use 128 characters or fewer.");
export const displayNameSchema = z.string().trim().min(1, "Tell us what to call you.").max(80, "Use 80 characters or fewer.");

export const signInSchema = z.object({ email: emailSchema, password: z.string().min(1, "Enter your password.").max(128) });
export const signUpSchema = z.object({ displayName: displayNameSchema, email: emailSchema, password: passwordSchema });
export const emailOnlySchema = z.object({ email: emailSchema });
export const newPasswordSchema = z.object({ password: passwordSchema });

export type FieldErrors = Partial<Record<"email" | "password" | "displayName" | "confirm", string>>;

/** The first problem for each field, ready to show under it. */
export function fieldErrorsFrom(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if ((key === "email" || key === "password" || key === "displayName") && !out[key]) out[key] = issue.message;
  }
  return out;
}

/** One field's message, for checking as the person leaves it. Null means fine. */
export function checkField(field: "email" | "password" | "displayName" | "signInPassword", value: string): string | null {
  const schema = field === "email" ? emailSchema : field === "displayName" ? displayNameSchema : field === "password" ? passwordSchema : signInSchema.shape.password;
  const result = schema.safeParse(value);
  return result.success ? null : (result.error.issues[0]?.message ?? "Check this field.");
}
