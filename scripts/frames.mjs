// @ts-nocheck
// Builds the street's frame sequence:   npm run frames
//
// The home page's walk to the cinema used to be a dozen huge live layers. Instead, this photographs the
// finished scene (art, camera, night, lights, shades; no words, no buttons) at about a hundred camera
// positions, and the page flips through those pictures on one canvas. Run it again after changing any
// hero or lobby artwork. It starts its own development server and a headless Chromium (no window).
//
// Writes public/frames/NNN.webp, public/frames/lobby.webp and src/components/browse/story/frames.json.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { cameraAt } from "../src/lib/story/camera.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [WIDTH, HEIGHT] = [1600, 1000]; // 16:10, the shape of a MacBook screen
const COUNT = Number(process.env.FRAME_COUNT ?? 110);
const QUALITY = Number(process.env.FRAME_QUALITY ?? 68);
const END = 0.445; // past this the doorway's light covers the street
const out = join(root, "public/frames");
const PORT = 3111;
const base = `http://127.0.0.1:${PORT}`;

// Frames go where the picture changes: equal steps of "how much has moved", not equal steps of scroll.
const ramp = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const change = (p) => Math.log(10) * cameraAt(p) + 0.9 * ramp(p, 0.03, 0.3) + 0.35 * ramp(p, 0.05, 0.24) + 0.3 * ramp(p, 0.05, 0.3) + 1.2 * p;
const positions = [];
for (let i = 0; i < COUNT; i++) {
  const target = (change(END) * i) / (COUNT - 1);
  let low = 0, high = END;
  for (let k = 0; k < 40; k++) {
    const middle = (low + high) / 2;
    if (change(middle) < target) low = middle;
    else high = middle;
  }
  positions.push(+low.toFixed(5));
}

const server = spawn(process.execPath, [join(root, "node_modules/next/dist/bin/next"), "dev", "--port", String(PORT)], {
  cwd: root,
  env: { ...process.env, NK_DIST_DIR: ".next-frames" },
  stdio: "ignore",
});
let browser;
try {
  for (let i = 0; ; i++) {
    if (await fetch(`${base}/icon.svg`).then((r) => r.ok, () => false)) break;
    if (i > 600) throw new Error("The development server did not start.");
    await new Promise((done) => setTimeout(done, 200));
  }
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
  const hide = "nextjs-portal,body>a,[role=status],.nk-petal-fall{display:none!important}*{animation:none!important;transition:none!important}";
  const settle = () =>
    page.evaluate(async () => {
      await document.fonts.ready;
      document.querySelectorAll("[data-bake-stage] img").forEach((img) => (img.loading = "eager"));
      await Promise.all([...document.querySelectorAll("[data-bake-stage] img")].map((img) => img.decode().catch(() => {})));
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done))));
    });
  const shoot = async (name, quality) => {
    const png = await page.screenshot({ type: "png" });
    const file = await sharp(png).webp({ quality, effort: 5 }).toFile(join(out, name));
    return file.size;
  };

  await page.goto(`${base}/dev-bake/story?quality=high`, { waitUntil: "load", timeout: 180_000 });
  await page.addStyleTag({ content: hide });
  await page.waitForSelector("[data-bake-stage] img");
  await page.waitForTimeout(2500);
  const distance = await page.evaluate(() => document.querySelector('[data-rail="street"]').offsetHeight - innerHeight);
  if (distance < HEIGHT) throw new Error("The bake page is not pinned, so there is nothing to scroll.");

  let total = 0;
  for (const [i, position] of positions.entries()) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), position * distance);
    await settle();
    total += await shoot(`${String(i).padStart(3, "0")}.webp`, QUALITY);
    if (i % 20 === 0) console.log(`frame ${i + 1} of ${COUNT}`);
  }

  await page.goto(`${base}/dev-bake/lobby`, { waitUntil: "load", timeout: 180_000 });
  await page.addStyleTag({ content: hide });
  await settle();
  await page.waitForTimeout(800);
  total += await shoot("lobby.webp", 82);

  // A fingerprint in the address, so a browser never mixes old and new frames.
  const hash = createHash("sha256");
  for (const name of readdirSync(out).sort()) hash.update(name).update(String((await sharp(join(out, name)).metadata()).size ?? 0));
  const manifest = { width: WIDTH, height: HEIGHT, version: hash.digest("hex").slice(0, 8), bytes: total, positions };
  writeFileSync(join(root, "src/components/browse/story/frames.json"), `${JSON.stringify(manifest)}\n`);
  console.log(`${COUNT} frames and the lobby: ${(total / 1e6).toFixed(1)} MB in public/frames/`);
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
