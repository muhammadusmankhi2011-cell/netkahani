import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

// So tests that need movie data can tell whether there is a TMDB key (the site itself loads this file anyway).
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

// The tests run the real site and a real database, but in a throwaway folder: your own accounts in
// .data/ are never touched. (Playwright loads this file in every worker, so the folder is made once
// and shared through the environment.)
process.env.NK_E2E_DATA ??= mkdtempSync(join(tmpdir(), "netkahani-e2e-"));

const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 30_000 },
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { ...devices["Desktop Chrome"], baseURL: `http://127.0.0.1:${PORT}`, headless: true, trace: "on-first-retry" },
  webServer: {
    command: `npx next dev --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}/icon.svg`,
    env: { NK_DIST_DIR: ".next-e2e", NETKAHANI_DATA_DIR: process.env.NK_E2E_DATA },
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
