// @ts-nocheck
// Proof screenshots of the account screens at 1440 and 360 wide, headless.
//   node scripts/account-shots.mjs <outDir> <baseUrl> <prefix>
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [out, base = "http://127.0.0.1:3210", prefix = "accounts"] = process.argv.slice(2);
const PAGES = {
  "sign-in": "/sign-in",
  "sign-up": "/sign-up",
  forgot: "/forgot-password",
  reset: "/reset-password",
  "check-email": "/auth/check-email?kind=signup&email=sam%40example.com&next=%2Fmy-list",
  confirmed: "/auth/confirmed?next=%2Fmy-list",
  "link-problem": "/auth/error?reason=link&next=%2Fmy-list",
  title: "/title/27205?type=movie",
  home: "/",
};
const browser = await chromium.launch({ headless: true });
const problems = [];
for (const [w, h] of [[1440, 900], [360, 800]]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  page.on("pageerror", (e) => problems.push(`${w} ${page.url()} pageerror ${String(e).slice(0, 1800)}`));
  page.on("console", (m) => m.type() === "error" && problems.push(`${w} console ${m.text().slice(0, 200)}`));
  for (const [name, path] of Object.entries(PAGES)) {
    await page.goto(base + path + (path.includes("?") ? "&" : "?") + "quality=high", { waitUntil: "load" });
    await page.waitForTimeout(name === "home" ? 2500 : 1500);
    await page.screenshot({ path: `${out}/${prefix}-${name}-${w}.jpg`, type: "jpeg", quality: 80 });
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(`${w} sideways scroll on ${name}`);
  }
  await page.context().close();
}
console.log("problems:", JSON.stringify(problems, null, 1));
await browser.close();
