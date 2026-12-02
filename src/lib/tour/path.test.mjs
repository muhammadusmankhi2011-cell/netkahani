import assert from "node:assert/strict";
import { test } from "node:test";
import { buildRoute } from "./path.ts";

const stops = [
  { y: 0, seconds: 0, linger: 0 },
  { y: 1000, seconds: 3, linger: 0.2 },
  { y: 1100, seconds: 2, linger: 0.2 },
  { y: 5000, seconds: 4, linger: 0 },
];

test("the tour takes the time asked for and ends on the last stop", () => {
  const route = buildRoute(stops, 30);
  assert.equal(route.duration, 30);
  assert.equal(route.at(0), 0);
  assert.equal(route.at(30), 5000);
  assert.equal(route.at(99), 5000);
});

test("it never scrolls backwards or jumps", () => {
  const route = buildRoute(stops, 30);
  let last = 0;
  for (let t = 0; t <= 30; t += 1 / 60) {
    const y = route.at(t);
    assert.ok(y >= last - 0.001, `went back at ${t}`);
    assert.ok(y - last < 60, `jumped ${y - last}px in one frame at ${t}`);
    last = y;
  }
});

test("it slows down at a beat", () => {
  const route = buildRoute(stops, 30);
  const speed = (t) => route.at(t + 0.05) - route.at(t - 0.05);
  const beat = (3 / 9) * 30;
  assert.ok(speed(beat) < speed(beat / 2) / 2);
});

test("stops that do not move forward are ignored", () => {
  const route = buildRoute([stops[0], { y: 0, seconds: 5, linger: 0 }, stops[3]], 10);
  assert.equal(route.at(10), 5000);
});
