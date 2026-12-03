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
//   FRAME_SIZES=3600     build only these widths. 3600 is not part of a normal run, so after changing the
//                        art run this too (wide-3600 is in git; the 16:10 3600 set is not).
//                        Without it: every standard width of both shapes (src/lib/story/frameSize.ts).
//   FRAME_QUALITY=90     JPEG quality.
//   FRAME_COUNT=110      camera positions.
//   FRAME_FORCE=1        rewrite every file. Normally a file that would not visibly change is left alone,
//                        because the graphics chip never draws exactly the same twice and git would keep
//                        another 80 MB each time. Use it after changing the JPEG settings.
//
// Writes public/frames/[wide-]<width>/NNN.jpg, public/frames/lobby/ and src/components/browse/story/frames.json.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { LOBBY_SIZES, SHAPES, ULTRA_SIZE } from "../src/lib/story/frameSize.ts";
import { cameraAt } from "../src/lib/story/camera.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ONLY = process.env.FRAME_SIZES?.split(",").map(Number);
const FORCE = process.env.FRAME_FORCE === "1";
const COUNT = Number(process.env.FRAME_COUNT ?? 110);
const QUALITY = Number(process.env.FRAME_QUALITY ?? 90);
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

/**
 * True when the file on disk already looks the same. Between two runs the graphics chip wobbles a few
 * hundred values by up to about 16 steps; a real change to the art moves far more than that.
 */
async function unchanged(file, next) {
  if (FORCE || !existsSync(file)) return false;
  const [a, b] = await Promise.all([sharp(file).raw().toBuffer(), sharp(next).raw().toBuffer()]);
  if (a.length !== b.length) return false;
  let wobbles = 0;
  const allowed = a.length * 0.00005;
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 6 && ++wobbles > allowed) return false;
  return true;
}

/** Saves one photograph at each of `widths`, shrinking from the largest so all sizes match. */
async function save(png, widths, path, shape, seed, jpeg = JPEG) {
  for (const width of widths) {
    const height = Math.round(width / shape);
    const data = await sharp(png).removeAlpha().resize(width, height, { fit: "fill" }).raw().toBuffer();
    const next = await sharp(grain(data, seed), { raw: { width, height, channels: 3 } }).jpeg(jpeg).toBuffer();
    const file = join(out, path(width));
    mkdirSync(dirname(file), { recursive: true });
    if (!(await unchanged(file, next))) writeFileSync(file, next);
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
  browser = await chromium.launch({ headless: true, channel: "chromium", args: ["--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist"] });
  const hide = "nextjs-portal,body>a,[role=status],.nk-petal-fall{display:none!important}*{animation:none!important;transition:none!important}";
  const settle = (page) =>
    page.evaluate(async () => {
      await document.fonts.ready;
      document.querySelectorAll("[data-bake-stage] img").forEach((img) => (img.loading = "eager"));
      await Promise.all([...document.querySelectorAll("[data-bake-stage] img")].map((img) => img.decode().catch(() => {})));
      for (let i = 0; i < 4; i++) await new Promise((done) => requestAnimationFrame(done));
    });
  const open = async (path, width, height, scale) => {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale / width });
    await page.goto(`${base}${path}`, { waitUntil: "load", timeout: 180_000 });
    await page.addStyleTag({ content: hide });
    await page.waitForSelector("[data-bake-stage]");
    await page.waitForTimeout(2500);
    return page;
  };
  const shoot = (page) => page.screenshot({ type: "png", timeout: 120_000 });

  for (const [name, shape] of Object.entries(SHAPES)) {
    const widths = ONLY ?? [...shape.sizes];
    const page = await open("/dev-bake/story?quality=high", shape.width, shape.height, Math.max(...widths));
    const distance = await page.evaluate(() => document.querySelector('[data-rail="street"]').offsetHeight - innerHeight);
    if (distance < shape.height) throw new Error("The bake page is not pinned, so there is nothing to scroll.");
    for (const [i, position] of positions.entries()) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), position * distance);
      await settle(page);
      await save(await shoot(page), widths, (width) => `${shape.folder}${width}/${String(i).padStart(3, "0")}.jpg`, shape.width / shape.height, i);
      if (i % 20 === 0) console.log(`${name} frame ${i + 1} of ${COUNT}`);
    }
    await page.close();
  }

  // The lobby is drawn with CSS, so it is photographed once per shape rather than stretched. One picture
  // per shape can afford the best settings: its faint lattice and thin gold lines survive.
  for (const [name, shape] of ONLY ? [] : Object.entries(SHAPES)) {
    const page = await open("/dev-bake/lobby", shape.width, shape.height, Math.max(...LOBBY_SIZES));
    await settle(page);
    await save(await shoot(page), LOBBY_SIZES, (width) => `lobby/${name}-${width}.jpg`, shape.width / shape.height, COUNT, { ...JPEG, quality: 96, chromaSubsampling: "4:4:4" });
    await page.close();
  }

  // A fingerprint in the address, so a browser never mixes old and new frames.
  const hash = createHash("sha256");
  const bytes = {};
  const ultra = [`${ULTRA_SIZE}`]; // the 16:10 set, local only
  const standard = [...Object.values(SHAPES).flatMap((shape) => shape.sizes.map((width) => `${shape.folder}${width}`)), `wide-${ULTRA_SIZE}`, "lobby"];
  for (const folder of [...standard, ...ultra]) {
    if (!existsSync(join(out, folder))) continue;
    const names = readdirSync(join(out, folder)).sort();
    const size = names.reduce((sum, name) => sum + statSync(join(out, folder, name)).size, 0);
    console.log(`${folder}: ${names.length} files, ${(size / 1e6).toFixed(1)} MB in public/frames/${folder}/`);
    if (ultra.includes(folder)) continue; // optional and local, so not part of what is committed
    bytes[folder] = size;
    for (const name of names) hash.update(`${folder}/${name}`).update(readFileSync(join(out, folder, name)));
  }
  const manifest = { version: hash.digest("hex").slice(0, 8), bytes, positions };
  writeFileSync(join(root, "src/components/browse/story/frames.json"), `${JSON.stringify(manifest)}
`);
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
