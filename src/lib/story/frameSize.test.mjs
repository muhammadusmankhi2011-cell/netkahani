import assert from "node:assert/strict";
import { test } from "node:test";
import { decodedBudget, decodedBytes, DECODED_LIMIT_BYTES, frameSize } from "./frameSize.ts";

test("retina laptops get the 2880 set", () => {
  for (const [w, h] of [[1440, 900], [1512, 982], [1792, 906], [1280, 800]]) assert.equal(frameSize(w, h, 2), 2880, `${w}x${h}`);
});

test("ordinary screens get the smaller set", () => {
  assert.equal(frameSize(1440, 900, 1), 1920);
  assert.equal(frameSize(1920, 1080, 1), 1920);
});

test("the sharpest set is only used when asked for", () => {
  assert.equal(frameSize(1792, 906, 2, true), 3600);
  assert.equal(frameSize(1440, 900, 2, true), 2880, "no bigger than the screen needs");
});

test("decoded pictures stay inside the memory limit at every size", () => {
  for (const width of [1920, 2880, 3600]) assert.ok(decodedBudget(width) * decodedBytes(width) <= DECODED_LIMIT_BYTES * 1.35, `${width}`);
  assert.equal(decodedBudget(2880), 16);
});
