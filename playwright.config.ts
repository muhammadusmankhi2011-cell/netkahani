import { defineConfig, devices } from "@playwright/test";

// Two copies of the site run side by side:
//   open  (port 3100): no Supabase keys, whatever .env.local says. Browsing and the "not set up" state.
//   keys  (port 3101): keys that point at the tiny fake Supabase in e2e/fake-supabase.mjs, on this computer only.
const OPEN = 3100;
const KEYS = 3101;
const FAKE = 54329;

const server = (port: number, env: Record<string, string>) => ({
  command: `npx next dev --port ${port}`,
  url: `http://127.0.0.1:${port}/icon.svg`,
  env,
  reuseExistingServer: false,
  timeout: 180_000,
});

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 30_000 },
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { headless: true, trace: "on-first-retry" },
  projects: [
    { name: "open", testMatch: /(browse|accounts-off)\.spec\.ts/, use: { ...devices["Desktop Chrome"], baseURL: `http://127.0.0.1:${OPEN}` } },
    { name: "keys", testMatch: /accounts\.spec\.ts/, use: { ...devices["Desktop Chrome"], baseURL: `http://127.0.0.1:${KEYS}` } },
  ],
  webServer: [
    server(OPEN, { NK_DIST_DIR: ".next-e2e-open", NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "" }),
    server(KEYS, { NK_DIST_DIR: ".next-e2e-keys", NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${FAKE}`, NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key" }),
    { command: "node e2e/fake-supabase.mjs", url: `http://127.0.0.1:${FAKE}/health`, reuseExistingServer: false },
  ],
});
