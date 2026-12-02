// @ts-nocheck
// Bakes the hero scene's planes into WebP pictures (see bakeLayers.tsx for why).
//
//   npm run dev            (in one terminal; the bake pages only exist in dev)
//   node scripts/bake-hero.mjs [http://localhost:3000]
//
// Opens each /dev-bake/<name> page in headless Chromium (no window), photographs
// it on a see-through background at its full size, and writes
// public/art/hero/<name>.webp. Run it again after changing any hero artwork.
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
import { mkdirSync, statSync } from "node:fs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright"));
const sharp = require("sharp");

const base = process.argv[2] ?? "http://localhost:3000";
const names = process.argv.slice(3);
const all = ["sky", "sun", "mountains", "town", "cinema", "mist", "night", "night-cinema"];
const out = "public/art/hero";
// Soft glows band when squeezed too hard, so only the sun (huge, smooth) gets a lower setting.
const quality = { sun: 74, night: 80, "night-cinema": 80 };
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ headless: true });
for (const name of names.length ? names : all) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await page.goto(`${base}/dev-bake/${name}`, { waitUntil: "load" });
  await page.addStyleTag({ content: "html,body{background:transparent!important;margin:0}body>a,nextjs-portal{display:none!important}" });
  await page.evaluate(() => document.fonts.ready);
  const svg = page.locator("svg[data-bake]");
  const { width, height } = await svg.evaluate((el) => ({ width: el.getAttribute("width"), height: el.getAttribute("height") }));
  await page.setViewportSize({ width: Math.round(Number(width)), height: Math.round(Number(height)) });
  await page.waitForTimeout(300);
  const png = await page.screenshot({ omitBackground: true, type: "png" });
  const file = `${out}/${name}.webp`;
  await sharp(png).webp({ quality: quality[name] ?? 84, alphaQuality: 90, effort: 5 }).toFile(file);
  console.log(name, `${width}x${height}`, `${Math.round(statSync(file).size / 1024)} KB`);
  await page.close();
}
await browser.close();
