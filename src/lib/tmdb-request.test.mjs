import assert from "node:assert/strict";
import test from "node:test";

import { requestTmdb } from "./tmdb-request.ts";

test("TMDB request returns mocked JSON on its first successful response", async () => {
  const seen = [];
  const result = await requestTmdb("https://example.test/movie/1", {
    fetchImplementation: async (url, init) => {
      seen.push({ url, hasAbortSignal: init?.signal instanceof AbortSignal });
      return Response.json({ title: "A test film" });
    },
  });

  assert.deepEqual(result, { data: { title: "A test film" }, reason: null });
  assert.deepEqual(seen, [{ url: "https://example.test/movie/1", hasAbortSignal: true }]);
});

test("TMDB request retries a rate limit response using Retry-After", async () => {
  let calls = 0;
  const delays = [];
  const result = await requestTmdb("https://example.test/movie/1", {
    fetchImplementation: async () => {
      calls += 1;
      return calls === 1
        ? new Response(null, { status: 429, headers: { "retry-after": "0" } })
        : Response.json({ id: 1 });
    },
    wait: async (milliseconds) => { delays.push(milliseconds); },
  });

  assert.equal(calls, 2);
  assert.deepEqual(delays, [0]);
  assert.deepEqual(result, { data: { id: 1 }, reason: null });
});

test("TMDB request returns a safe null fallback after repeated server failures", async () => {
  let calls = 0;
  const result = await requestTmdb("https://example.test/movie/1", {
    fetchImplementation: async () => {
      calls += 1;
      return new Response(null, { status: 503 });
    },
    wait: async () => {},
  });

  assert.equal(calls, 3);
  assert.deepEqual(result, { data: null, reason: "HTTP 503" });
});
