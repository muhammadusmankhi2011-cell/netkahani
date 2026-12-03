import assert from "node:assert/strict";
import { test } from "node:test";
import { createJudge, QUALITY_SCRIPT, QUALITY_VERSION, SAMPLING } from "./quality.ts";

/** Feeds `seconds` of frames made by repeating `pattern`; returns how many times a drop was asked for. */
function run(pattern, seconds) {
  const judge = createJudge();
  let drops = 0;
  for (let time = 0, i = 0; time < seconds * 1000; i++) {
    const gap = pattern[i % pattern.length];
    time += gap;
    if (judge.add(gap) !== null) drops++;
  }
  return drops;
}

test("one hitch never lowers the quality", () => {
  assert.equal(run([...Array(100).fill(16.7), 250, ...Array(600).fill(16.7)], 12), 0);
});

test("a steady 50 frames a second (one in five late) never lowers it", () => {
  assert.equal(run([16.7, 16.7, 16.7, 16.7, 33.3], 30), 0);
});

test("half the frames late, kept up, lowers it", () => {
  assert.equal(run([16.7, 33.3], 6.5), 1);
});

test("one bad stretch on its own does not", () => {
  const judge = createJudge();
  let drops = 0;
  const feed = (gap, ms) => {
    for (let time = 0; time < ms; time += gap) if (judge.add(gap) !== null) drops++;
  };
  feed(33.3, SAMPLING.windowMs);
  feed(16.7, SAMPLING.windowMs * 2);
  feed(33.3, SAMPLING.windowMs);
  assert.equal(drops, 0);
});

/** Runs the inline <head> script against a pretend browser holding `saved`. */
function startTier(saved, { search = "", width = 1792 } = {}) {
  const html = { dataset: {} };
  const run = new Function("document", "location", "navigator", "matchMedia", "innerWidth", "localStorage", "URLSearchParams", QUALITY_SCRIPT);
  run({ documentElement: html }, { search }, { hardwareConcurrency: 12 }, () => ({ matches: false }), width, { getItem: () => (saved ? JSON.stringify(saved) : null) }, URLSearchParams);
  return html.dataset.quality;
}
const low = { tier: "low", until: Date.now() + 60_000, why: "test" };

test("a computer starts at high; ultra only when asked for", () => {
  assert.equal(startTier(null), "high");
  assert.equal(startTier(null, { search: "?quality=ultra" }), "ultra");
});

test("a rating from another version of the site is forgotten", () => {
  assert.equal(startTier(low), "high", "the old format has no version");
  assert.equal(startTier({ ...low, v: "something-else" }), "high");
});

test("a rating from this version is kept, and ?quality= beats it", () => {
  assert.equal(startTier({ ...low, v: QUALITY_VERSION }), "low");
  assert.equal(startTier({ ...low, v: QUALITY_VERSION }, { search: "?quality=high" }), "high");
});
