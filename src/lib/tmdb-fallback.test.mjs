import assert from "node:assert/strict";
import test from "node:test";

import { withFallback } from "./tmdb-fallback.ts";

test("uses the supplied mock data when a TMDB request has no result", () => {
  const fallback = [{ id: 9001, title: "Local title" }];

  assert.equal(withFallback(null, fallback), fallback);
  assert.equal(withFallback(undefined, fallback), fallback);
});

test("keeps live TMDB data when a request succeeds", () => {
  const liveTitles = [{ id: 27205, title: "Inception" }];
  const fallback = [{ id: 9001, title: "Local title" }];

  assert.equal(withFallback(liveTitles, fallback), liveTitles);
});
