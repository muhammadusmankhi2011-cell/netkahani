import assert from "node:assert/strict";
import { test } from "node:test";
import { buildRoute } from "./path.ts";

const stops = [
  { y: 0, pause: 0 },
  { y: 1000, pause: 1 },
  { y: 1100, pause: 0 },
  { y: 5000, pause: 0 },
];
const options = { seconds: 30, ramp: 2, dip: 1.6 };

test("the tour takes the time asked for and ends on the last stop", () => {
  const route = buildRoute(stops, options);
  assert.ok(Math.abs(route.duration - 30) < 0.2, `${route.duration} s`);
  assert.equal(route.at(0), 0);
  assert.equal(route.at(route.duration), 5000);
  assert.equal(route.at(99), 5000);
});

test("it never scrolls backwards or jumps", () => {
  const route = buildRoute(stops, options);
  let last = 0;
  for (let t = 0; t <= route.duration; t += 1 / 60) {
    const y = route.at(t);
    assert.ok(y >= last - 0.001, `went back at ${t}`);
    assert.ok(y - last < 60, `jumped ${y - last}px in one frame at ${t}`);
    last = y;
  }
});

test("it eases in at the start, slows at a pause and eases out at the end", () => {
  const route = buildRoute(stops, options);
  const speed = (t) => (route.at(t + 0.05) - route.at(t - 0.05)) / 0.1;
  assert.ok(speed(0.1) < route.cruise / 4, "starts gently");
  assert.ok(speed(route.duration - 0.1) < route.cruise / 4, "ends gently");
  // Find when the page passes the paused stop: the speed there is well below cruising.
  let t = 0;
  while (route.at(t) < 1000) t += 0.01;
  assert.ok(speed(t) < route.cruise * 0.6);
});

test("a kept cruising speed survives re-measuring the page", () => {
  const first = buildRoute(stops, options);
  const grown = buildRoute([...stops.slice(0, -1), { y: 6000, pause: 0 }], { ...options, cruise: first.cruise });
  assert.equal(grown.cruise, first.cruise);
  // Up to the point where the routes differ, the page is in the same place.
  for (const t of [1, 3, 5, 8]) assert.ok(Math.abs(grown.at(t) - first.at(t)) < 0.5);
  assert.ok(grown.duration > first.duration);
});

test("stops that do not move forward are ignored", () => {
  const route = buildRoute([stops[0], { y: 0, pause: 0 }, stops[3]], { seconds: 10, ramp: 1, dip: 1 });
  assert.equal(route.at(route.duration), 5000);
});
