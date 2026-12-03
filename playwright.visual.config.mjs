import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "@playwright/test";
import { GPU_ARGS } from "./scripts/perf/lib.mjs";

// The picture guard (npm run test:visual): is the street still as sharp as the stored pictures?
// Runs the production site, headless; no window opens.
const PORT = 3200;

export default defineConfig({
  testDir: "./visual",
  testMatch: "*.spec.mjs",
  workers: 1,
  timeout: 180_000,
  reporter: "list",
  use: { baseURL: `http://127.0.0.1:${PORT}`, headless: true, channel: "chromium", launchOptions: { args: GPU_ARGS } },
  webServer: {
    command: `npx next build && npx next start --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}/icon.svg`,
    env: { NK_DIST_DIR: ".next-perf", NETKAHANI_DATA_DIR: mkdtempSync(join(tmpdir(), "netkahani-visual-")) },
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
