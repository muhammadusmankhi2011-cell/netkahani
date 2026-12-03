// @ts-nocheck
// Builds the street's frame sequence:   npm run frames
//
// The home page's walk to the cinema used to be a dozen huge live layers. Instead, this photographs the
// finished scene (art drawn from its vector source, camera, night, lights, shades; no words, no buttons)
// at about a hundred camera positions, and the page flips through those pictures on one canvas. Run it
// again after changing any hero or lobby artwork. It starts its own development server and a headless
// Chromium (no window), and takes about five minutes.
//
// Options (environment variables):
//   FRAME_SIZES=1920,2880   widths to build. 3600 is the optional ?quality=ultra set (not kept in git).
//   FRAME_QUALITY=90        JPEG quality.
//   FRAME_COUNT=110         camera positions.
//
// Writes public/frames/<width>/NNN.jpg, lobby.jpg, lobby-wide.jpg and src/components/browse/story/frames.json.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { FRAME_SIZES, ULTRA_SIZE } from "../src/lib/story/frameSize.ts";
import { cameraAt } from "../src/lib/story/camera.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [WIDTH, HEIGHT] = [1600, 1000]; // the layout the camera maths uses: 16:10, the shape of a MacBook screen
const SIZES = (process.env.FRAME_SIZES ?? FRAME_SIZES.join(",")).split(",").map(Number).sort((a, b) => a - b);
const COUNT = Number(process.env.FRAME_COUNT ?? 110);
const QUALITY = Number(process.env.FRAME_QUALITY ?? 90);
const END = 0.445; // past this the doorway's light covers the street
const out = join(root, "public/frames");
const PORT = 3111;
const base = `http://127.0.0.1:${PORT}`;
const largest = SIZES.at(-1);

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

/**
 * A very faint grain, up to one and a half steps of brightness. It breaks up the bands that smooth dusk
 * gradients otherwise show once compressed. The same seed gives the same file every run.
 */
function grain(data, seed) {
  let state = seed + 1;
  const random = () => (state = (state * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < data.length; i += 3) {
    const n = Math.round((random() - random()) * 1.5);
    for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, data[i + c] + n));
  }
  return data;
}

// JPEG, not WebP or AVIF: measured on an Intel MacBook it decodes fastest and bands least (PLAN.md).
// Not progressive: progressive files take longer to decode.
const JPEG = { quality: QUALITY, chromaSubsampling: "4:2:0", trellisQuantisation: true, overshootDeringing: true, quantisationTable: 3, optimiseCoding: true };

/** Saves one photograph at every size, shrinking from the largest so all sizes match. */
async function save(png, name, shape, seed) {
  for (const width of SIZES) {
    const height = Math.round(width / shape);
    const data = await sharp(png).removeAlpha().resize(width, height, { fit: "fill" }).raw().toBuffer();
    await sharp(grain(data, seed), { raw: { width, height, channels: 3 } }).jpeg(JPEG).toFile(join(out, String(width), name));
  }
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
  for (const width of SIZES) {
    rmSync(join(out, String(width)), { recursive: true, force: true });
    mkdirSync(join(out, String(width)), { recursive: true });
  }
  browser = await chromium.launch({ headless: true, channel: "chromium", args: ["--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: largest / WIDTH });
  const hide = "nextjs-portal,body>a,[role=status],.nk-petal-fall{display:none!important}*{animation:none!important;transition:none!important}";
  const settle = () =>
    page.evaluate(async () => {
      await document.fonts.ready;
      document.querySelectorAll("[data-bake-stage] img").forEach((img) => (img.loading = "eager"));
      await Promise.all([...document.querySelectorAll("[data-bake-stage] img")].map((img) => img.decode().catch(() => {})));
      for (let i = 0; i < 4; i++) await new Promise((done) => requestAnimationFrame(done));
    });

  await page.goto(`${base}/dev-bake/story?quality=high`, { waitUntil: "load", timeout: 180_000 });
  await page.addStyleTag({ content: hide });
  await page.waitForSelector("[data-bake-stage]");
  await page.waitForTimeout(2500);
  const distance = await page.evaluate(() => document.querySelector('[data-rail="street"]').offsetHeight - innerHeight);
  if (distance < HEIGHT) throw new Error("The bake page is not pinned, so there is nothing to scroll.");

  for (const [i, position] of positions.entries()) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), position * distance);
    await settle();
    await save(await page.screenshot({ type: "png", timeout: 120_000 }), `${String(i).padStart(3, "0")}.jpg`, WIDTH / HEIGHT, i);
    if (i % 20 === 0) console.log(`frame ${i + 1} of ${COUNT}`);
  }

  // The lobby is drawn with CSS, so it is photographed once per screen shape rather than stretched.
  for (const [name, height] of [["lobby.jpg", HEIGHT], ["lobby-wide.jpg", WIDTH / 2]]) {
    await page.setViewportSize({ width: WIDTH, height });
    await page.goto(`${base}/dev-bake/lobby`, { waitUntil: "load", timeout: 180_000 });
    await page.addStyleTag({ content: hide });
    await settle();
    await page.waitForTimeout(800);
    await save(await page.screenshot({ type: "png", timeout: 120_000 }), name, WIDTH / height, COUNT);
  }

  // A fingerprint in the address, so a browser never mixes old and new frames.
  const hash = createHash("sha256");
  const bytes = {};
  for (const width of [...FRAME_SIZES, ULTRA_SIZE]) {
    const folder = join(out, String(width));
    if (!existsSync(folder)) continue;
    const names = readdirSync(folder).sort();
    bytes[width] = names.reduce((sum, name) => sum + statSync(join(folder, name)).size, 0);
    if (width !== ULTRA_SIZE) for (const name of names) hash.update(name).update(readFileSync(join(folder, name)));
    console.log(`${width} wide: ${names.length} files, ${(bytes[width] / 1e6).toFixed(1)} MB in public/frames/${width}/`);
  }
  delete bytes[ULTRA_SIZE]; // optional and local, so not part of what is committed
  const manifest = { width: WIDTH, height: HEIGHT, version: hash.digest("hex").slice(0, 8), bytes, positions };
  writeFileSync(join(root, "src/components/browse/story/frames.json"), `${JSON.stringify(manifest)}\n`);
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
