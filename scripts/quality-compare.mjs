// @ts-nocheck
// Compares how sharp the street looks in two or three running copies of the site:
//
//   node scripts/quality-compare.mjs out-folder old=http://127.0.0.1:3202 now=http://127.0.0.1:3200 [...]
//
// The first one listed is the reference. Text, posters, petals and loops are hidden so only the artwork
// is compared. Writes crops, difference pictures and a table (quality.md) into the folder. No window.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";

const [out, ...rest] = process.argv.slice(2);
const sites = rest.map((s) => s.split(/=(.*)/).slice(0, 2));
// The brief's two laptop sizes, plus the owner's own window.
const SIZES = [[1440, 900, 1], [1440, 900, 2], [1512, 982, 1], [1512, 982, 2], [1792, 906, 2]];
const POSITIONS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const ART_ONLY = `header,nav,h1,h2,h3,p,a,button,img[src*="tmdb"],img[src*="/_next/image"],.nk-petal,.nk-petal-fall,[data-autopilot-bar],nextjs-portal{visibility:hidden!important}
*{animation:none!important;transition:none!important;caret-color:transparent!important}`;
mkdirSync(out, { recursive: true });

const grey = async (buffer) => sharp(buffer).removeAlpha().greyscale().raw().toBuffer({ resolveWithObject: true });
/** Variance of the Laplacian: higher means more fine detail, lower means softer. */
function sharpness({ data, info: { width: w, height: h } }) {
  let n = 0, mean = 0, m2 = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const v = 4 * data[i] - data[i - 1] - data[i + 1] - data[i - w] - data[i + w];
    n++; const d = v - mean; mean += d / n; m2 += d * (v - mean);
  }
  return m2 / n;
}
/** Structural similarity over 8x8 blocks: 1 means identical. */
function ssim(a, b) {
  const { width: w, height: h } = a.info;
  let total = 0, blocks = 0;
  for (let y = 0; y + 8 <= h; y += 8) for (let x = 0; x + 8 <= w; x += 8) {
    let ma = 0, mb = 0, va = 0, vb = 0, cov = 0;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = (y + j) * w + x + i; ma += a.data[k]; mb += b.data[k]; }
    ma /= 64; mb /= 64;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const k = (y + j) * w + x + i; const p = a.data[k] - ma, q = b.data[k] - mb; va += p * p; vb += q * q; cov += p * q; }
    total += ((2 * ma * mb + 6.5) * (2 * (cov / 63) + 58.5)) / ((ma * ma + mb * mb + 6.5) * (va / 63 + vb / 63 + 58.5));
    blocks++;
  }
  return total / blocks;
}

const browser = await chromium.launch({ headless: true, channel: "chromium", args: ["--enable-gpu", "--use-angle=metal", "--ignore-gpu-blocklist"] });
const shots = {};
for (const [name, url] of sites) {
  for (const [width, height, scale] of SIZES) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
    const page = await context.newPage();
    await page.goto(`${url}/?quality=high`, { waitUntil: "load" });
    await page.addStyleTag({ content: ART_ONLY });
    await page.waitForTimeout(3500);
    const distance = await page.evaluate(() => document.querySelector('[data-rail="street"]').offsetHeight - innerHeight);
    for (const position of POSITIONS) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), (position / 100) * distance);
      await page.waitForTimeout(1800);
      shots[`${name} ${width}x${height}@${scale} ${position}`] = await page.screenshot();
    }
    await context.close();
    console.log(name, `${width}x${height}@${scale}`, "done");
  }
}
await browser.close();

const [reference, ...others] = sites.map(([name]) => name);
const rows = [];
for (const [width, height, scale] of SIZES) {
  for (const position of POSITIONS) {
    const key = (name) => `${name} ${width}x${height}@${scale} ${position}`;
    const ref = await grey(shots[key(reference)]);
    const row = { size: `${width}x${height}@${scale}`, position, [reference]: { sharp: sharpness(ref) } };
    for (const name of others) {
      const other = await grey(shots[key(name)]);
      let se = 0;
      for (let i = 0; i < ref.data.length; i++) se += (ref.data[i] - other.data[i]) ** 2;
      row[name] = { sharp: sharpness(other), ssim: ssim(ref, other), psnr: se ? 10 * Math.log10(65025 / (se / ref.data.length)) : 99 };
    }
    rows.push(row);
  }
}
const mean = (list) => list.reduce((s, v) => s + v, 0) / list.length;
const street = rows.filter((r) => r.position <= 40);
let md = `# Picture quality: ${sites.map(([n]) => n).join(", ")}\n\nArtwork only (text, posters, petals hidden), headless, quality high. "Detail" is the variance of the Laplacian (higher = sharper). SSIM and PSNR say how close each is to "${reference}" (SSIM 1 = identical).\n\n## Averages over the street (story 0 to 40%)\n\n| window | detail: ${reference} | ${others.map((n) => `detail: ${n} | SSIM: ${n} | PSNR: ${n}`).join(" | ")} |\n|---|---|${others.map(() => "---|---|---").join("|")}|\n`;
for (const [width, height, scale] of SIZES) {
  const size = `${width}x${height}@${scale}`;
  const mine = street.filter((r) => r.size === size);
  md += `| ${size} | ${mean(mine.map((r) => r[reference].sharp)).toFixed(1)} | ${others.map((n) => `${mean(mine.map((r) => r[n].sharp)).toFixed(1)} | ${mean(mine.map((r) => r[n].ssim)).toFixed(3)} | ${mean(mine.map((r) => r[n].psnr)).toFixed(1)}`).join(" | ")} |\n`;
}
md += `\n## Every position\n\n| window | story | detail: ${reference} | ${others.map((n) => `detail: ${n} | SSIM: ${n}`).join(" | ")} |\n|---|---|---|${others.map(() => "---|---").join("|")}|\n`;
for (const r of rows) md += `| ${r.size} | ${r.position}% | ${r[reference].sharp.toFixed(1)} | ${others.map((n) => `${r[n].sharp.toFixed(1)} | ${r[n].ssim.toFixed(3)}`).join(" | ")} |\n`;
writeFileSync(join(out, "quality.md"), md);

// Side-by-side crops of the same spot (the cinema front), shown pixel for pixel.
const label = (text, width) => Buffer.from(`<svg width="${width}" height="28"><rect width="100%" height="100%" fill="#000"/><text x="10" y="20" fill="#fff" font-size="18" font-family="Helvetica">${text}</text></svg>`);
for (const [width, height, scale] of SIZES.filter((s) => s[2] === 2)) {
  for (const position of [0, 20, 30, 100]) {
    const parts = [];
    for (const [i, [name]] of sites.entries()) {
      const shot = shots[`${name} ${width}x${height}@${scale} ${position}`];
      const m = await sharp(shot).metadata();
      const crop = await sharp(shot).extract({ left: Math.round(m.width / 2) - 300, top: Math.round(m.height * (position === 100 ? 0.2 : 0.55)), width: 600, height: 360 }).png().toBuffer();
      parts.push({ input: label(name, 600), left: i * 606, top: 0 }, { input: crop, left: i * 606, top: 28 });
    }
    await sharp({ create: { width: sites.length * 606 - 6, height: 388, channels: 3, background: "#fff" } }).composite(parts).jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toFile(join(out, `crop-${width}-${String(position).padStart(3, "0")}.jpg`));
  }
}
// Where the newest copy differs from the reference (brighter = more different, boosted 4x).
const newest = others.at(-1);
for (const position of [0, 30]) {
  const key = (name) => `${name} 1512x982@2 ${position}`;
  await sharp(shots[key(reference)]).removeAlpha().composite([{ input: shots[key(newest)], blend: "difference" }]).png().toBuffer()
    .then((b) => sharp(b).linear([4, 4, 4], [0, 0, 0]).resize(1512).jpeg({ quality: 85 }).toFile(join(out, `diff-${String(position).padStart(3, "0")}.jpg`)));
}
console.log(md.split("## Every position")[0]);
