import assert from "node:assert/strict";
import { test } from "node:test";
import { decodedBudget, decodedBytes, DECODED_LIMIT_BYTES, frameSize } from "./frameSize.ts";

const pick = (...args) => { const { shape, size } = frameSize(...args); return `${shape} ${size}`; };

test("full-screen retina laptops get the tall 2880 set", () => {
  for (const [w, h] of [[1440, 900], [1512, 982], [1280, 800]]) assert.equal(pick(w, h, 2), "tall 2880", `${w}x${h}`);
});

test("a wide browser window gets the wide set, so nothing is cropped or over-zoomed", () => {
  assert.equal(pick(1792, 906, 2), "wide 2880");
});

test("ordinary screens get the smaller set when it is enough", () => {
  assert.equal(pick(1440, 900, 1), "tall 1920");
  assert.equal(pick(1600, 1000, 1), "tall 1920");
});

const both = { tall: true, wide: true };

test("3600, once built, is used by itself on wide windows that need it", () => {
  assert.equal(pick(1792, 906, 2, both), "wide 3600");
  assert.equal(pick(1440, 720, 2, both), "wide 2880", "no bigger than the screen needs");
});

test("3600 at 16:10 only when asked for: it could not keep up", () => {
  assert.equal(pick(1512, 982, 2, both), "tall 2880");
  assert.equal(pick(1512, 982, 2, both, true), "tall 3600");
});

test("decoded pictures stay inside the memory limit", () => {
  for (const [size, shape] of [[1920, "tall"], [2880, "tall"], [2880, "wide"], [3600, "tall"], [3600, "wide"]]) {
    assert.ok(decodedBudget(size, shape) * decodedBytes(size, shape) <= DECODED_LIMIT_BYTES * 1.05, `${shape} ${size}`);
  }
  assert.equal(decodedBudget(2880, "tall"), 16);
  assert.equal(decodedBudget(2880, "wide"), 20);
});
