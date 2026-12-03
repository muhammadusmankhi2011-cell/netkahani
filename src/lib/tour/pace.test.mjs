import assert from "node:assert/strict";
import { test } from "node:test";
import { DIP_SECONDS, PACE, RAMP_SECONDS, TOUR_SECONDS } from "./pace.ts";
import { buildRoute } from "./path.ts";

test("the whole tour is about 80 to 90 seconds", () => {
  assert.ok(TOUR_SECONDS >= 80 && TOUR_SECONDS <= 90, `${TOUR_SECONDS} s`);
});

test("the pauses are small and only where there is something to read", () => {
  const paused = PACE.filter((part) => (part.pause ?? 0) > 0);
  for (const part of paused) assert.ok(part.pause <= 1.5, `${part.id} pauses ${part.pause} s`);
  assert.ok(paused.some((part) => part.id === "booth"));
  assert.ok(paused.some((part) => part.id.startsWith("pick-")));
  assert.ok(paused.reduce((sum, part) => sum + part.pause, 0) < TOUR_SECONDS * 0.15);
});

// The home page as measured at 1440x900 (scroll position where each part starts). The opening is short and
// the genre chapters are tall: the old pace gave every part fixed seconds, so the start crawled at ~100 px/s
// and the end raced at ~700 px/s. This guards that it cannot drift back.
const MEASURED = {
  opening: 0, tonight: 891, count: 1242, "number-one": 1566, doors: 2160, "pick-1": 3132, "pick-2": 3645, "pick-3": 4158,
  "pick-4": 4671, "pick-5": 5184, "lobby-end": 5400, booth: 6272, action: 7696, drama: 10603, classics: 15121,
  "poster-wall": 15519, adventure: 16528, family: 19454, "after-dark": 22410, intermission: 27232,
};

test("every part of the tour moves at about the same speed, whatever its height", () => {
  const stops = [...PACE.map((part) => ({ id: part.id, y: MEASURED[part.id], pause: part.pause ?? 0 })), { id: "intermission", y: MEASURED.intermission, pause: 0 }];
  const route = buildRoute(stops, { seconds: TOUR_SECONDS, ramp: RAMP_SECONDS, dip: DIP_SECONDS });
  assert.ok(Math.abs(route.duration - TOUR_SECONDS) < 1, `${route.duration} s`);

  // When the page passes each stop.
  const passes = [];
  for (let t = 0, i = 0; t <= route.duration + 0.01 && i < stops.length; t += 0.005) {
    while (i < stops.length && route.at(t) >= stops[i].y - 0.5) passes.push({ ...stops[i++], t });
  }
  assert.equal(passes.length, stops.length);
  const parts = passes.slice(0, -1).map((stop, i) => {
    const next = passes[i + 1];
    // A part's own pauses (the dip around a paused stop is shared with the part before it) are planned, so
    // they are taken out: what is left is the speed you feel while moving.
    const planned = stop.pause / 2 + next.pause / 2;
    return { id: stop.id, speed: (next.y - stop.y) / (next.t - stop.t - planned) };
  });
  // The first and last parts hold the gentle start and end.
  const middle = parts.slice(1, -1);
  const mean = middle.reduce((sum, part) => sum + part.speed, 0) / middle.length;
  for (const part of middle) {
    assert.ok(Math.abs(part.speed - mean) / mean <= 0.25, `${part.id}: ${part.speed.toFixed(0)} px/s against ${mean.toFixed(0)} px/s`);
  }
  // And never a burst: no moment anywhere is more than a quarter above cruising.
  for (let t = 0; t < route.duration; t += 0.05) {
    const speed = (route.at(t + 0.05) - route.at(t)) / 0.05;
    assert.ok(speed <= route.cruise * 1.01 && speed <= mean * 1.25, `${speed.toFixed(0)} px/s at ${t.toFixed(2)} s`);
  }
});
