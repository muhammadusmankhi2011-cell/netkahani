import assert from "node:assert/strict";
import test from "node:test";

import { myListItemSchema } from "./validation/my-list.ts";

test("My List accepts a positive TMDB id with a supported media type", () => {
  const result = myListItemSchema.safeParse({ tmdbId: 27205, mediaType: "movie" });
  assert.equal(result.success, true);
});

test("My List rejects unsafe ids and unsupported media types", () => {
  for (const value of [
    { tmdbId: 0, mediaType: "movie" },
    { tmdbId: -1, mediaType: "tv" },
    { tmdbId: 1.5, mediaType: "movie" },
    { tmdbId: Number.MAX_SAFE_INTEGER + 1, mediaType: "movie" },
    { tmdbId: 42, mediaType: "person" },
  ]) {
    assert.equal(myListItemSchema.safeParse(value).success, false);
  }
});
