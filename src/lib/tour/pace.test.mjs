import assert from "node:assert/strict";
import { test } from "node:test";
import { PACE, TOUR_SECONDS } from "./pace.ts";
import { buildRoute } from "./path.ts";

test("the whole tour is between 60 and 90 seconds", () => {
  assert.ok(TOUR_SECONDS >= 60 && TOUR_SECONDS <= 90, `${TOUR_SECONDS} s`);
});

test("the theater doors and the poster wall get more time than an ordinary part", () => {
  const seconds = (id) => PACE.find((part) => part.id === id).seconds;
  assert.ok(seconds("doors") >= seconds("action"));
  assert.ok(seconds("doors") > seconds("count"));
  assert.ok(seconds("poster-wall") > seconds("action"));
});

test("a chapter gets its time whatever its height", () => {
  // Two parts of 6 seconds each; the second is three times as tall.
  const route = buildRoute(
    [
      { y: 0, seconds: 0, linger: 0.4, id: "short" },
      { y: 1000, seconds: 6, linger: 0.4, id: "tall" },
      { y: 4000, seconds: 6, linger: 0, id: "end" },
    ],
    12,
  );
  assert.equal(route.part(0), "short");
  assert.equal(route.part(5.99), "short");
  assert.equal(route.part(6.01), "tall");
  assert.ok(Math.abs(route.at(6) - 1000) < 1);
  assert.equal(route.at(12), 4000);
});
