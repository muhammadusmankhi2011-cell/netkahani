import { createHash, randomBytes } from "node:crypto";
import type { Store, UserRow } from "../db/store.ts";
import { hashSecret, newRecoveryCode, normaliseRecoveryCode, verifySecret } from "./password.ts";

/**
 * The account rules, with no web framework in them (so unit tests can run them against an in-memory
 * database): create an account, check a password, reset it with a recovery code, and manage sessions.
 */

export const SESSION_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;

// Checked when an email has no account, so "unknown email" takes as long as "wrong password".
let dummyHash: Promise<string> | undefined;
const decoy = () => (dummyHash ??= hashSecret(randomBytes(16).toString("hex")));

export async function createAccount(store: Store, input: { email: string; displayName: string; password: string }) {
  const recoveryCode = newRecoveryCode();
  const [passwordHash, recoveryHash] = await Promise.all([hashSecret(input.password), hashSecret(normaliseRecoveryCode(recoveryCode))]);
  const user = store.users.create({ email: input.email, displayName: input.displayName, passwordHash, recoveryHash });
  return user ? { user, recoveryCode } : null;
}

export async function checkPassword(store: Store, email: string, password: string): Promise<UserRow | null> {
  const user = store.users.byEmail(email);
  const matches = await verifySecret(password, user?.passwordHash ?? (await decoy()));
  return user && matches ? user : null;
}

/** Forgot password: the right recovery code sets a new password, signs out everywhere and issues a new code. */
export async function resetWithRecoveryCode(store: Store, email: string, code: string, newPassword: string) {
  const user = store.users.byEmail(email);
  const matches = await verifySecret(normaliseRecoveryCode(code), user?.recoveryHash ?? (await decoy()));
  if (!user || !matches) return null;

  const recoveryCode = newRecoveryCode();
  const [passwordHash, recoveryHash] = await Promise.all([hashSecret(newPassword), hashSecret(normaliseRecoveryCode(recoveryCode))]);
  // False if another reset used this code a moment ago: a recovery code works exactly once.
  if (!store.users.replaceCredentials(user.id, user.recoveryHash, passwordHash, recoveryHash)) return null;
  store.sessions.deleteForUser(user.id);
  return { user, recoveryCode };
}

// The database keeps only a fingerprint of the session token. Someone who reads the file cannot use it as a cookie.
const sessionId = (token: string) => createHash("sha256").update(token).digest("hex");

export function createSession(store: Store, userId: string, now = Date.now()): { token: string; expiresAt: number } {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = now + SESSION_DAYS * DAY;
  store.sessions.deleteExpired(now);
  store.sessions.insert(sessionId(token), userId, expiresAt);
  return { token, expiresAt };
}

/**
 * Who does this cookie belong to? With `slide`, a session used more than a day after its last renewal
 * gets a fresh 30 days (`renewed: true` tells the caller to send the cookie again).
 */
export function readSession(store: Store, token: string | undefined, { now = Date.now(), slide = false } = {}) {
  if (!token) return null;
  const id = sessionId(token);
  const session = store.sessions.find(id);
  if (!session) return null;
  const user = session.expiresAt > now ? store.users.byId(session.userId) : null;
  if (!user) {
    store.sessions.delete(id);
    return null;
  }
  const renewed = slide && session.expiresAt - now < (SESSION_DAYS - 1) * DAY;
  if (renewed) store.sessions.extend(id, now + SESSION_DAYS * DAY);
  return { user, renewed };
}

export function endSession(store: Store, token: string | undefined): void {
  if (token) store.sessions.delete(sessionId(token));
}
