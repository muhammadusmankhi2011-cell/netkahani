// @ts-nocheck
// Screenshots the top of every page that has a scene header (headless, no window).
//   node scripts/header-shots.mjs <baseUrl> <prefix> [--width 1440]
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH ?? join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright"));
const [base, prefix] = process.argv.slice(2);
const wi = process.argv.indexOf("--width");
const width = wi > 0 ? Number(process.argv[wi + 1]) : 1440;
const routes = {
  "genres-index": "/genres", adventure: "/genres/adventure", action: "/genres/action", drama: "/genres/drama", family: "/genres/family",
  thriller: "/genres/thriller", history: "/genres/history", "new-popular": "/new-and-popular", trailers: "/trailers", search: "/search", title: "/title/1300968?type=movie", "not-found": "/nope",
};
const b = await chromium.launch({ args: ["--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width, height: 900 } });
for (const [name, path] of Object.entries(routes)) {
  await p.goto(base + path, { waitUntil: "load" }).catch(() => {});
  await p.waitForTimeout(3500);
  await p.screenshot({ path: `design/progress/${prefix}-${width}-${name}.jpg`, type: "jpeg", quality: 80 });
  console.log("saved", name);
}
await b.close();
