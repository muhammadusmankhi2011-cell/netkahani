import { randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";

/**
 * Passwords are never stored. We store a scrypt hash: a slow, salted fingerprint that cannot be turned
 * back into the password. The settings travel inside the string ("scrypt$N$r$p$salt$hash"), so they can
 * be raised later without breaking old accounts.
 */
const N = 32768;
const R = 8;
const P = 1;
const KEY_LENGTH = 64;

function derive(secret: string, salt: Buffer, n: number, r: number, p: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(secret, salt, KEY_LENGTH, { N: n, r, p, maxmem: 128 * n * r * 2 }, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

export async function hashSecret(secret: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(secret, salt, N, R, P);
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifySecret(secret: string, stored: string): Promise<boolean> {
  const [scheme, n, r, p, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await derive(secret, Buffer.from(salt, "base64"), Number(n), Number(r), Number(p));
  // Constant-time compare: how long it takes says nothing about how many characters matched.
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

// No 0/O or 1/I, so a code copied by hand cannot be misread.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/** A one-time recovery code like "7KQ2-MXWP-4RTD-9HJA" (about 80 bits of randomness). */
export function newRecoveryCode(): string {
  return Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")).join("-");
}

/** Forgives lower case, spaces and missing dashes when someone types their code back in. */
export function normaliseRecoveryCode(code: string): string {
  return code.toUpperCase().replace(/[^0-9A-Z]/g, "");
}
