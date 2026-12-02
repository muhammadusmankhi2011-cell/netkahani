// @ts-nocheck
// Lists the biggest painted layers at a scroll position (what the graphics chip holds in memory), by the page
// element that owns each one.   node scripts/layer-audit.mjs <url> <scrollY>[,<scrollY>...] [--dpr 2]
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = (() => { for (const w of ["playwright", process.env.PLAYWRIGHT_PATH, join(homedir(), ".npm/_npx/2334a3ea0ef73d73/node_modules/playwright")]) { try { if (w) return require(w); } catch {} } throw new Error("no playwright"); })();
const args = process.argv.slice(2);
const url = args[0];
const spots = (args[1] ?? "0").split(",").map(Number);
const dpr = args.includes("--dpr") ? Number(args[args.indexOf("--dpr") + 1]) : 2;
const browser = await chromium.launch({ headless: true, args: ["--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist"] });
const context = await browser.newContext({ viewport: { width: 1536, height: 960 }, deviceScaleFactor: dpr });
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(3000);
let layers = [];
await cdp.send("DOM.enable");
await cdp.send("LayerTree.enable");
cdp.on("LayerTree.layerTreeDidChange", (e) => { if (e.layers) layers = e.layers; });
for (const y of spots) {
  await page.evaluate((v) => scrollTo(0, v), y);
  await page.waitForTimeout(1500);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const drawing = layers.filter((l) => l.drawsContent);
  const rows = [];
  for (const l of drawing) {
    let who = "";
    try {
      if (l.backendNodeId) { const { node } = await cdp.send("DOM.describeNode", { backendNodeId: l.backendNodeId }); const a = node.attributes ?? []; const cls = a[a.indexOf("class") + 1] ?? ""; who = `${node.localName}${cls ? "." + cls.split(" ").slice(0, 3).join(".") : ""}`.slice(0, 70); }
    } catch {}
    rows.push({ w: Math.round(l.width), h: Math.round(l.height), mb: +((Math.min(l.height, 1920) * l.width * 4 * dpr * dpr) / 1e6).toFixed(1), who });
  }
  rows.sort((a, b) => b.mb - a.mb);
  const total = rows.reduce((s, r) => s + r.mb, 0);
  console.log(`\n== scrollY ${y}: ${layers.length} layers, ${drawing.length} drawing, ~${Math.round(total)} MB (2-screen cap)`);
  rows.slice(0, 14).forEach((r) => console.log(`  ${String(r.mb).padStart(6)} MB  ${r.w}x${r.h}  ${r.who}`));
}
await browser.close();
