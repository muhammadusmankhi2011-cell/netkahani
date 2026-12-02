// @ts-nocheck
// Headless screenshots at chosen scroll positions (no window on the owner's screen).
//
//   node scripts/shots.mjs <url> <prefix> <y1,y2,...> [--width 1440] [--height 900] [--reduced] [--dir design/progress]
//
// Scroll positions may be pixels (1200) or screens (2.5s = 2.5 x viewport height).
// Files are written as <dir>/<prefix>-<width>-y<position>.jpg
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright"));

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
// Positional arguments are the ones that are not flags or a flag's value.
const positional = args.filter((a, i) => !a.startsWith("--") && !(args[i - 1]?.startsWith("--") && args[i - 1] !== "--reduced"));
const [url, prefix, positions] = positional;
const width = Number(flag("width", 1440));
const height = Number(flag("height", 900));
const dir = flag("dir", "design/progress");
const reduced = args.includes("--reduced");

const browser = await chromium.launch({ headless: true, args: ["--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist"] });
const context = await browser.newContext({
  viewport: { width, height },
  reducedMotion: reduced ? "reduce" : "no-preference",
  isMobile: width < 700,
  hasTouch: width < 700,
});
const page = await context.newPage();
page.on("console", (m) => m.type() === "error" && console.log("console error:", m.text().slice(0, 200)));
page.on("pageerror", (e) => console.log("page error:", e.message.slice(0, 200)));
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(2500);
for (const raw of positions.split(",")) {
  const y = raw.endsWith("s") ? Math.round(parseFloat(raw) * height) : Number(raw);
  // Step towards the target like a real scroll so scroll-linked values settle.
  await page.evaluate((target) => window.scrollTo(0, target), y);
  await page.waitForTimeout(900);
  const file = `${dir}/${prefix}-${width}-y${raw}.jpg`;
  await page.screenshot({ path: file, type: "jpeg", quality: 82 });
  console.log("saved", file);
}
await browser.close();
