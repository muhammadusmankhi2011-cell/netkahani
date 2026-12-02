import assert from "node:assert/strict";
import test from "node:test";

import { friendlyAuthError } from "./auth/errors.ts";
import { accountHref, addParam, parseAddParam, safeNext } from "./auth/safe-next.ts";
import { checkField, emailSchema, fieldErrorsFrom, newPasswordSchema, signInSchema, signUpSchema } from "./validation/auth.ts";

test("safeNext keeps paths on this site, including their query", () => {
  assert.equal(safeNext("/my-list"), "/my-list");
  assert.equal(safeNext("/title/27205?type=movie&add=movie%3A27205"), "/title/27205?type=movie&add=movie%3A27205");
  assert.equal(safeNext("/"), "/");
});

test("safeNext refuses anything that could leave the site", () => {
  for (const bad of ["//evil.com", "/\\evil.com", "\\\\evil.com", "https://evil.com", "http://evil.com/x", "javascript:alert(1)", "evil.com", "", "/a\nb", "/\u0000", null, undefined, 42]) {
    assert.equal(safeNext(bad), "/my-list", `should refuse ${String(bad)}`);
  }
  assert.equal(safeNext("//evil.com", "/"), "/");
  assert.equal(safeNext("x".repeat(700)), "/my-list");
});

test("accountHref carries a safe next and drops an unsafe one", () => {
  assert.equal(accountHref("/sign-in"), "/sign-in");
  assert.equal(accountHref("/sign-in", "//evil.com"), "/sign-in");
  assert.equal(accountHref("/sign-up", "/title/1?type=tv"), "/sign-up?next=%2Ftitle%2F1%3Ftype%3Dtv");
});

test("a pending My List add survives the trip through sign-in", () => {
  assert.equal(addParam("movie", 27205), "movie:27205");
  assert.deepEqual(parseAddParam("tv:1396"), { mediaType: "tv", tmdbId: 1396 });
  for (const bad of [null, "", "person:5", "movie:0", "movie:-1", "movie:abc", "movie:99999999999", "movie:1;drop"]) {
    assert.equal(parseAddParam(bad), null, `should refuse ${bad}`);
  }
});

test("email and password rules explain themselves", () => {
  assert.equal(emailSchema.safeParse("  me@example.com ").success, true);
  assert.equal(checkField("email", ""), "Enter your email address.");
  assert.equal(checkField("email", "nope"), "That does not look like an email address.");
  assert.equal(checkField("password", "short"), "Use at least 8 characters.");
  assert.equal(checkField("password", "long enough"), null);
  assert.equal(checkField("signInPassword", ""), "Enter your password.");
  assert.equal(checkField("displayName", "   "), "Tell us what to call you.");
});

test("sign-up and sign-in report one message per field", () => {
  const bad = signUpSchema.safeParse({ displayName: "", email: "x", password: "123" });
  assert.equal(bad.success, false);
  assert.deepEqual(Object.keys(fieldErrorsFrom(bad.error)).sort(), ["displayName", "email", "password"]);
  assert.equal(signInSchema.safeParse({ email: "a@b.co", password: "anything" }).success, true);
  assert.equal(newPasswordSchema.safeParse({ password: "1234567" }).success, false);
});

test("auth errors become kind sentences and never echo the provider text", () => {
  assert.match(friendlyAuthError({ status: 429, message: "x" }), /Too many tries/);
  assert.match(friendlyAuthError({ code: "over_email_send_rate_limit" }), /Too many tries/);
  assert.match(friendlyAuthError({ message: "For security purposes, you can only request this after 45 seconds." }), /Too many tries/);
  assert.match(friendlyAuthError({ code: "invalid_credentials" }), /do not match/);
  assert.match(friendlyAuthError({ code: "email_not_confirmed" }), /confirm your email/);
  assert.match(friendlyAuthError({ code: "user_already_exists" }), /already an account/);
  assert.match(friendlyAuthError({ code: "weak_password" }), /stronger password/);
  assert.match(friendlyAuthError({ code: "otp_expired" }), /expired/);
  const unknown = friendlyAuthError({ message: "database connection string postgres://secret" });
  assert.doesNotMatch(unknown, /postgres|secret/);
});
