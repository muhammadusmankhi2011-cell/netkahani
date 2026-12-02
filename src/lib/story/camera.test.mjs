import assert from "node:assert/strict";
import { test } from "node:test";
import { cameraAt, framePair, framePlace } from "./camera.ts";

test("the camera starts still and ends at the door", () => {
  assert.equal(cameraAt(0), 0);
  assert.equal(cameraAt(1), 1);
});

test("framePair picks the neighbours and clamps at both ends", () => {
  const positions = [0, 0.1, 0.2];
  assert.deepEqual(framePair(positions, -1), { a: 0, b: 0, mix: 0 });
  assert.deepEqual(framePair(positions, 0.5), { a: 2, b: 2, mix: 0 });
  const middle = framePair(positions, 0.15);
  assert.equal(middle.a, 1);
  assert.equal(middle.b, 2);
  assert.ok(Math.abs(middle.mix - 0.5) < 1e-9);
});

test("a frame drawn at its own position, on its own shape of screen, fills it exactly", () => {
  const place = framePlace(0.2, 0.2, 1600, 1000, 1600, 1000);
  assert.ok(Math.abs(place.x) < 1e-9 && Math.abs(place.y) < 1e-9);
  assert.equal(place.width, 1600);
});

test("a frame stretched to a later camera position still covers the screen", () => {
  for (const [cw, ch] of [[1440, 900], [1512, 982], [1920, 1080], [1280, 960]]) {
    for (let p = 0; p < 0.44; p += 0.01) {
      const at = framePlace(p, p + 0.008, 1600, 1000, cw, ch);
      assert.ok(at.x <= 0.01 && at.y <= 0.5, `left/top gap at ${p} on ${cw}x${ch}`);
      assert.ok(at.x + at.width >= cw - 0.01 && at.y + at.height >= ch - 0.5, `right/bottom gap at ${p} on ${cw}x${ch}`);
    }
  }
});
