// @ts-nocheck
// Computes contrast of header and room text over their photographs (headless, no window).
//   node scripts/contrast-check.mjs <baseUrl>
// For each page it finds the heading and the description under it, hides their text (colour: transparent),
// photographs the boxes they occupy, takes the 95th-percentile brightness behind them (the bright parts are
// the ones that hurt legibility), and works out the contrast of the real text colour against that.
// Needs: heading 3:1 (large text), description 4.5:1.
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright"));
const sharp = require("sharp");
const base = process.argv[2];
const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const INK = [244, 239, 230];
async function backdropLum(buf) {
  const { data } = await sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const ls = []; for (let i = 0; i < data.length; i += 3) ls.push(lum(data[i], data[i + 1], data[i + 2]));
  ls.sort((a, b) => a - b); return ls[Math.floor(ls.length * 0.95)];
}
const genres = ["action","adventure","animation","comedy","crime","documentary","drama","family","fantasy","history","horror","music","mystery","romance","sci-fi","tv-movie","thriller","war","western"];
const pages = [...genres.map((g) => [`/genres/${g}`, "header h1", "header p"]), ["/genres", "header h1", "header p"], ["/new-and-popular", "header h1", "header p"], ["/trailers", "header h1", "header p"], ["/search", "header h1", "header p"], ["/title/1300968?type=movie", "#title-heading", "#title-heading ~ p"], ["/nope", "header h1", "header p"]];
const rooms = ["action", "drama", "adventure", "family", "after-dark"];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
let fails = 0;
async function measure(label, hSel, dSel, scrollTo) {
  const els = await p.evaluate(({ hSel, dSel }) => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const x = e.getBoundingClientRect(); return { x: x.x, y: x.y, w: x.width, h: x.height }; }; return { h: r(hSel), d: r(dSel) }; }, { hSel, dSel });
  await p.addStyleTag({ content: `${hSel}, ${dSel}, ${hSel} *, ${dSel} * { color: transparent !important; text-shadow: none !important; }` });
  await p.waitForTimeout(250);
  const out = [];
  for (const [name, r, need] of [["heading", els.h, 3], ["text", els.d, 4.5]]) {
    if (!r || r.w < 2) continue;
    const clip = { x: Math.max(0, r.x), y: Math.max(0, r.y), width: Math.min(1440 - Math.max(0, r.x), r.w), height: Math.min(900 - Math.max(0, r.y), r.h) };
    if (clip.width < 2 || clip.height < 2) continue;
    const L = await backdropLum(await p.screenshot({ clip }));
    const c = ratio(lum(...INK), L); const ok = c >= need; if (!ok) fails++;
    out.push(`${name} ${c.toFixed(1)}:1${ok ? "" : " FAIL(need " + need + ")"}`);
  }
  console.log(label.padEnd(30), out.join(" | "));
}
for (const [path, h, d] of pages) {
  await p.goto(base + path, { waitUntil: "load" }); await p.waitForTimeout(3500);
  await measure(path, h, d);
}
for (const room of rooms) {
  await p.goto(base + "/", { waitUntil: "load" }); await p.waitForTimeout(2500);
  const y = await p.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY), room);
  await p.evaluate((v) => scrollTo(0, v - 600), y + 700); await p.waitForTimeout(800); await p.evaluate((v) => scrollTo(0, v), y + 700); await p.waitForTimeout(3500);
  await measure("home room " + room, `#${room}-heading`, `#${room}-heading ~ p`);
}
console.log("FAILS:", fails);
await b.close();
