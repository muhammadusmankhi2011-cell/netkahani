import sharp from "sharp";
import { MOODS, type MoodId } from "@/lib/art";

/**
 * Turns a TMDB backdrop into a picture painted in one mood (see lib/art.ts):
 * greyscale, stretched to use the whole tonal range, pushed through the
 * mood's gradient map (shadows to highlights), and given a fine film grain
 * baked into the pixels (so nothing grainy has to be drawn live in the
 * browser). Output is a small WebP. Runs on the server, once per picture;
 * the route that calls it asks CDNs and browsers to keep the result forever.
 */
function lookupTable(stops: Array<[number, string]>): Uint8Array {
  const rgb = stops.map(([at, hex]) => [at, parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)] as const);
  const table = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let a = rgb[0];
    let b = rgb[rgb.length - 1];
    for (let s = 0; s < rgb.length - 1; s++) {
      if (t >= rgb[s][0] && t <= rgb[s + 1][0]) {
        a = rgb[s];
        b = rgb[s + 1];
        break;
      }
    }
    const k = b[0] === a[0] ? 0 : (t - a[0]) / (b[0] - a[0]);
    for (let c = 0; c < 3; c++) table[i * 3 + c] = Math.round(a[c + 1] + (b[c + 1] - a[c + 1]) * k);
  }
  return table;
}

export async function gradeBackdrop(source: Buffer, mood: MoodId, width: number): Promise<Buffer> {
  const { data, info } = await sharp(source)
    .resize({ width, withoutEnlargement: true })
    .greyscale()
    .normalise({ lower: 2, upper: 98 })
    // Lift the middle tones: night scenes are mostly shadow and would go muddy through the map.
    .gamma(1.5)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const table = lookupTable(MOODS[mood].stops);
  const out = Buffer.alloc(info.width * info.height * 3);
  let seed = 2463534242;
  for (let i = 0; i < info.width * info.height; i++) {
    // xorshift: a cheap repeatable noise, so the grain is the same every time.
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const grain = ((seed >>> 0) % 13) - 6;
    const g = Math.min(255, Math.max(0, data[i * info.channels] + grain)) * 3;
    out[i * 3] = table[g];
    out[i * 3 + 1] = table[g + 1];
    out[i * 3 + 2] = table[g + 2];
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } }).webp({ quality: 70, effort: 4 }).toBuffer();
}
