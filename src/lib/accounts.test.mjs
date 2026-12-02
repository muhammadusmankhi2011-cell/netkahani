import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { checkPassword, createAccount, createSession, endSession, readSession, resetWithRecoveryCode, SESSION_DAYS } from "./auth/accounts.ts";
import { hashSecret, newRecoveryCode, normaliseRecoveryCode, verifySecret } from "./auth/password.ts";
import { createRateLimiter } from "./auth/rate-limit.ts";
import { isSameOrigin } from "./auth/same-origin.ts";
import { openStore } from "./db/store.ts";

const DAY = 24 * 60 * 60 * 1000;
const sam = { email: "sam@example.com", displayName: "Sam", password: "chai-time-7" };

test("passwords are salted scrypt hashes that only the right password matches", async () => {
  const [first, second] = await Promise.all([hashSecret("chai-time-7"), hashSecret("chai-time-7")]);
  assert.match(first, /^scrypt\$32768\$8\$1\$/);
  assert.notEqual(first, second, "same password, different salt");
  assert.doesNotMatch(first, /chai/);
  assert.equal(await verifySecret("chai-time-7", first), true);
  assert.equal(await verifySecret("chai-time-8", first), false);
  assert.equal(await verifySecret("chai-time-7", "not a hash"), false);
});

test("recovery codes are readable and forgive typing style", () => {
  const code = newRecoveryCode();
  assert.match(code, /^[2-9A-HJ-NP-Z]{4}(-[2-9A-HJ-NP-Z]{4}){3}$/);
  assert.equal(normaliseRecoveryCode(` ${code.toLowerCase().replaceAll("-", " ")} `), code.replaceAll("-", ""));
});

test("emails are unique, whatever the capitals", async () => {
  const store = openStore(":memory:");
  const first = await createAccount(store, sam);
  assert.equal(first.user.email, "sam@example.com");
  assert.equal(await createAccount(store, { ...sam, email: "  SAM@Example.com " }), null);
});

test("the right password signs in; a wrong one or an unknown email does not", async () => {
  const store = openStore(":memory:");
  await createAccount(store, sam);
  assert.equal((await checkPassword(store, "SAM@example.com", sam.password)).displayName, "Sam");
  assert.equal(await checkPassword(store, sam.email, "wrong-pass-1"), null);
  assert.equal(await checkPassword(store, "nobody@example.com", sam.password), null);
});

test("sessions expire, slide forward when used, and end on sign-out", async () => {
  const store = openStore(":memory:");
  const { user } = await createAccount(store, sam);
  const start = Date.now();
  const { token, expiresAt } = createSession(store, user.id, start);
  assert.equal(expiresAt, start + SESSION_DAYS * DAY);
  assert.equal(store.sessions.find(token), null, "the raw token is never stored");

  assert.equal(readSession(store, token, { now: start, slide: true }).renewed, false);
  assert.equal(readSession(store, token, { now: start + 10 * DAY }).renewed, false, "no sliding unless asked");
  assert.equal(readSession(store, token, { now: start + 10 * DAY, slide: true }).renewed, true);
  // Renewed on day 10, so day 35 is still inside the new window and day 41 is not.
  assert.equal(readSession(store, token, { now: start + 35 * DAY }).user.id, user.id);
  assert.equal(readSession(store, token, { now: start + 41 * DAY }), null);
  assert.equal(readSession(store, token, { now: start }), null, "an expired session is deleted");

  const second = createSession(store, user.id, start);
  endSession(store, second.token);
  assert.equal(readSession(store, second.token), null);
  assert.equal(readSession(store, undefined), null);
  assert.equal(readSession(store, "made-up-token"), null);
});

test("a recovery code works once, sets the new password and signs out everywhere", async () => {
  const store = openStore(":memory:");
  const { user, recoveryCode } = await createAccount(store, sam);
  const { token } = createSession(store, user.id);

  assert.equal(await resetWithRecoveryCode(store, sam.email, "AAAA-AAAA-AAAA-AAAA", "new-pass-9"), null);
  assert.equal(await resetWithRecoveryCode(store, "nobody@example.com", recoveryCode, "new-pass-9"), null);

  const reset = await resetWithRecoveryCode(store, sam.email, recoveryCode.toLowerCase(), "new-pass-9");
  assert.notEqual(reset.recoveryCode, recoveryCode);
  assert.equal(readSession(store, token), null, "old sessions are gone");
  assert.equal(await checkPassword(store, sam.email, sam.password), null);
  assert.ok(await checkPassword(store, sam.email, "new-pass-9"));
  assert.equal(await resetWithRecoveryCode(store, sam.email, recoveryCode, "again-pass-1"), null, "the old code is used up");
  assert.ok(await resetWithRecoveryCode(store, sam.email, reset.recoveryCode, "again-pass-1"));
});

test("My List holds each title once and keeps people apart", async () => {
  const store = openStore(":memory:");
  const one = (await createAccount(store, sam)).user;
  const two = (await createAccount(store, { ...sam, email: "ada@example.com", displayName: "Ada" })).user;

  assert.equal(store.myList.add(one.id, 27205, "movie").created, true);
  assert.equal(store.myList.add(one.id, 27205, "movie").created, false);
  assert.equal(store.myList.add(one.id, 27205, "tv").created, true, "a film and a show may share a number");
  assert.equal(store.myList.add(two.id, 27205, "movie").created, true);
  assert.deepEqual(store.myList.list(one.id).map((item) => item.mediaType), ["tv", "movie"], "newest first");
  assert.equal(store.myList.list(two.id).length, 1);

  assert.equal(store.myList.remove(two.id, 27205, "tv"), false, "cannot remove another person's title");
  assert.equal(store.myList.list(one.id).length, 2);
  assert.equal(store.myList.remove(one.id, 27205, "tv"), true);
});

test("deleting a user takes their sessions and list with them", async () => {
  const store = openStore(":memory:");
  const { user } = await createAccount(store, sam);
  const { token } = createSession(store, user.id);
  store.myList.add(user.id, 1, "movie");
  store.users.delete(user.id);
  assert.equal(readSession(store, token), null);
  assert.deepEqual(store.myList.list(user.id), []);
});

test("the database file is created on first use, keeps data, and holds no plain password", async () => {
  const folder = mkdtempSync(join(tmpdir(), "netkahani-test-"));
  try {
    const file = join(folder, "nested", "netkahani.db");
    const first = openStore(file);
    const { recoveryCode } = await createAccount(first, sam);
    first.close();
    const second = openStore(file);
    assert.equal(second.users.byEmail(sam.email).displayName, "Sam");
    second.close();
    const bytes = readdirSync(join(folder, "nested")).map((name) => readFileSync(join(folder, "nested", name), "latin1")).join("");
    assert.doesNotMatch(bytes, /chai-time-7/);
    assert.equal(bytes.includes(recoveryCode.replaceAll("-", "")) || bytes.includes(recoveryCode), false);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test("the rate limit blocks after the allowed tries and opens again later", () => {
  let now = 0;
  const limiter = createRateLimiter(() => now);
  const rule = { limit: 3, windowMs: 1000 };
  for (let i = 0; i < 3; i += 1) assert.equal(limiter.take("a", rule).allowed, true);
  assert.deepEqual(limiter.take("a", rule), { allowed: false, retryAfterSeconds: 1 });
  assert.equal(limiter.take("b", rule).allowed, true, "another key is separate");
  now = 1001;
  assert.equal(limiter.take("a", rule).allowed, true);
  for (let i = 0; i < 5; i += 1) limiter.take("a", rule);
  limiter.clear("a");
  assert.equal(limiter.take("a", rule).allowed, true);
});

test("only requests from this same site may change things", () => {
  const headers = (values) => ({ get: (name) => values[name] ?? null });
  assert.equal(isSameOrigin(headers({ origin: "http://localhost:3000", host: "localhost:3000" })), true);
  assert.equal(isSameOrigin(headers({ origin: "http://evil.example", host: "localhost:3000" })), false);
  assert.equal(isSameOrigin(headers({ origin: "http://localhost:4000", host: "localhost:3000" })), false);
  assert.equal(isSameOrigin(headers({ origin: "null", host: "localhost:3000" })), false);
  assert.equal(isSameOrigin(headers({ host: "localhost:3000" })), false);
});
