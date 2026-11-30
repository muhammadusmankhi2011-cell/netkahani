import assert from "node:assert/strict";
import test from "node:test";
import { getBestTrailer } from "./trailer.ts";

const video = (overrides = {}) => ({
  id: "video-1",
  key: "youtube-key",
  name: "Trailer",
  site: "YouTube",
  type: "Trailer",
  official: true,
  publishedAt: "2026-01-01",
  ...overrides,
});

test("prefers an official YouTube trailer", () => {
  const teaser = video({ id: "teaser", type: "Teaser" });
  assert.equal(getBestTrailer([teaser, video()])?.id, "video-1");
});

test("uses an official YouTube teaser when no trailer exists", () => {
  assert.equal(getBestTrailer([video({ type: "Teaser" })])?.type, "Teaser");
});

test("returns null when only unofficial or non-YouTube videos exist", () => {
  assert.equal(getBestTrailer([
    video({ official: false }),
    video({ site: "Vimeo" }),
  ]), null);
});
