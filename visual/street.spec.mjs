// Fails if the street or the lobby look softer or different than the stored pictures.
//
//   npm run test:visual
//   UPDATE_PICTURES=1 npm run test:visual     only after changing the art on purpose; look at the new
//                                             pictures in visual/baseline/ before committing them.
//
// It reads the story canvas itself (no words, posters or petals in it), stretched to the screen's pixels
// and cut from the middle, so shrinking the frames, the canvas or the file quality shows up. Needs a TMDB key.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test, expect } from "@playwright/test";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const { positions } = JSON.parse(readFileSync(join(here, "../src/components/browse/story/frames.json"), "utf8"));
const hasKey = Boolean(process.env.TMDB_API_KEY) || (existsSync(".env.local") && /^TMDB_API_KEY=.+/m.test(readFileSync(".env.local", "utf8")));
test.skip(!hasKey, "needs TMDB_API_KEY");

/** The same pictures drawn twice differ by almost nothing, so these leave room only for that. */
const LIMIT = { psnr: 38, sharpness: [0.92, 1.12] };
const ART_ONLY = `header,nav,h1,h2,h3,p,a,button,img[src*="tmdb"],img[src*="/_next/image"],.nk-petal,.nk-petal-fall,nextjs-portal{visibility:hidden!important}*{animation:none!important;transition:none!important}`;
const WINDOWS = [
  // The owner's window.
  { width: 1792, height: 906, files: /files wide 3600/ },
  { width: 1440, height: 900, files: /files tall 2880/ },
];
const CROP = { width: 900, height: 560 };

async function detail(buffer) {
  const { data, info } = await sharp(buffer).greyscale().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  let n = 0, mean = 0, m2 = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const v = 4 * data[i] - data[i - 1] - data[i + 1] - data[i - w] - data[i + w];
    n++; const d = v - mean; mean += d / n; m2 += d * (v - mean);
  }
  return m2 / n;
}

async function compare(name, shot) {
  const file = join(here, "baseline", `${name}.png`);
  if (process.env.UPDATE_PICTURES === "1") {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, shot);
    return;
  }
  expect(existsSync(file), `no stored picture ${name}; run with UPDATE_PICTURES=1`).toBe(true);
  const [a, b] = await Promise.all([readFileSync(file), shot].map((x) => sharp(x).removeAlpha().raw().toBuffer()));
  expect(b.length, `${name}: size changed`).toBe(a.length);
  let se = 0;
  for (let i = 0; i < a.length; i++) se += (a[i] - b[i]) ** 2;
  const psnr = se ? 10 * Math.log10(65025 / (se / a.length)) : 99;
  const ratio = (await detail(shot)) / (await detail(readFileSync(file)));
  console.log(`${name}: PSNR ${psnr.toFixed(1)}, detail ${(ratio * 100).toFixed(0)}% of stored`);
  expect.soft(psnr, `${name}: looks different`).toBeGreaterThanOrEqual(LIMIT.psnr);
  expect.soft(ratio, `${name}: softer`).toBeGreaterThanOrEqual(LIMIT.sharpness[0]);
  expect.soft(ratio, `${name}: noisier`).toBeLessThanOrEqual(LIMIT.sharpness[1]);
}

const middle = async (buffer) => {
  const { width, height } = await sharp(buffer).metadata();
  return sharp(buffer).extract({ left: Math.round((width - CROP.width) / 2), top: Math.round((height - CROP.height) * 0.6), ...CROP }).png().toBuffer();
};

for (const { width, height, files } of WINDOWS) {
  test(`the street and the lobby stay sharp at ${width}x${height}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    await page.goto("/?quality=high");
    await page.addStyleTag({ content: ART_ONLY });
    const canvas = page.locator("[data-story-canvas]");
    await expect(canvas).toHaveAttribute("data-frames", files, { timeout: 30_000 });
    const distance = await page.evaluate(() => document.querySelector('[data-rail="street"]').offsetHeight - innerHeight);
    const go = (share) => page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), share * distance);
    for (const percent of [0, 10, 20, 30, 42]) {
      await go(percent / 100);
      // The canvas shows the nearest picture it has while others load: wait for the right one.
      // (the same rule as framePair in src/lib/story/camera.ts: the last position not past this one)
      const wanted = positions.filter((position) => position <= percent / 100).length;
      await expect(canvas).toHaveAttribute("data-frames", new RegExp(`^${wanted}/`), { timeout: 30_000 });
      await page.waitForTimeout(1200);
      const url = await canvas.evaluate((el) => el.toDataURL("image/png"));
      // Stretched to the screen's pixels, as the browser shows it: a smaller canvas then reads as softer.
      const shown = await sharp(Buffer.from(url.split(",")[1], "base64")).resize(width * 2, height * 2, { fit: "fill", kernel: "linear" }).png().toBuffer();
      await compare(`${width}-street-${String(percent).padStart(2, "0")}`, await middle(shown));
    }
    await go(0.8);
    await page.waitForTimeout(2000);
    await compare(`${width}-lobby`, await middle(await page.screenshot()));
    await context.close();
  });
}
