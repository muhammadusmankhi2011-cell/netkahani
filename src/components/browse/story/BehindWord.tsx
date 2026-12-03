import { cameraAt, doorY } from "@/lib/story/camera";
import { TOUR } from "./timeline";

/**
 * "Every story starts with a trailer", in giant outlined letters, sliding
 * across the sky from right to left as you walk in, and passing behind the
 * cinema. It is drawn on the story canvas rather than baked into the frames,
 * because it moves much faster than the camera does and would show twice
 * between two frames. To pass "behind", the town's own cut-out picture is
 * used as an eraser. Decoration (the same words are the page's headline).
 * High quality tier only.
 */
const TEXT = "Every story starts with a trailer";
const [FROM, TO] = TOUR.behind;

type Assets = { word: HTMLCanvasElement; town: ImageBitmap; scratch: HTMLCanvasElement };

export async function loadBehindWord(frameWidth: number): Promise<Assets> {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-fraunces") || "serif";
  // 9.5% of the screen's width, as the live version was.
  const size = frameWidth * 0.095;
  const font = `600 ${size}px ${family}`;
  // An ImageBitmap, not an <img>: a canvas drawing an <img> may decode it again in the middle of a scroll
  // (measured as a 55 ms frozen frame). A bitmap is decoded once, here, ahead of time.
  const [town] = await Promise.all([
    fetch("/art/hero/town.webp")
      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(String(response.status)))))
      .then((blob) => createImageBitmap(blob)),
    document.fonts.load(font, TEXT),
  ]);
  const word = document.createElement("canvas");
  const measure = word.getContext("2d")!;
  measure.font = font;
  word.width = Math.ceil(measure.measureText(TEXT).width) + 8;
  word.height = Math.ceil(size * 1.3);
  const paint = word.getContext("2d")!;
  paint.font = font;
  paint.textBaseline = "top";
  paint.strokeStyle = "rgb(243 213 138 / 0.65)";
  paint.lineWidth = 2;
  paint.strokeText(TEXT, 4, size * 0.04);
  return { word, town, scratch: document.createElement("canvas") };
}

/**
 * Draws the word for this moment. `toScreen` maps a point of the frame's own
 * window (fw x fh) onto the canvas: [scale, x offset, y offset].
 */
export function drawBehindWord(ctx: CanvasRenderingContext2D, assets: Assets, progress: number, fw: number, fh: number, toScreen: readonly [number, number, number]) {
  if (progress <= FROM || progress >= TO) return;
  const fade = Math.min(1, (progress - FROM) / 0.04, (TO - progress) / 0.07);
  const { word, town, scratch } = assets;
  const { width, height } = ctx.canvas;
  // Half the pixels is plenty for an outline behind a building.
  if (scratch.width !== width >> 1 || scratch.height !== height >> 1) {
    scratch.width = width >> 1;
    scratch.height = height >> 1;
  }
  const paint = scratch.getContext("2d")!;
  const e = cameraAt(progress);
  const [k, dx, dy] = toScreen;
  const doorX = fw / 2;
  const doorStart = doorY(0, fw, fh);
  const sceneWidth = Math.max(fw, (fh * 16) / 9);
  const sceneHeight = (sceneWidth * 9) / 16;
  const sceneLeft = (fw - sceneWidth) / 2;
  const sceneTop = fh - sceneHeight;
  // A plane of the scene at this camera position: grown about the door and risen with it.
  const plane = (zoom: number, lift: number) => {
    const s = zoom ** e;
    const rise = lift * (doorStart - doorY(e, fw, fh));
    paint.setTransform(1, 0, 0, 1, 0, 0);
    paint.scale(0.5, 0.5);
    paint.translate(dx, dy);
    paint.scale(k, k);
    paint.translate(doorX, doorStart - rise);
    paint.scale(s, s);
    paint.translate(-doorX, -doorStart);
  };

  paint.setTransform(1, 0, 0, 1, 0, 0);
  paint.globalCompositeOperation = "source-over";
  paint.clearRect(0, 0, scratch.width, scratch.height);
  plane(1.3, 0.2);
  const t = (progress - FROM) / (TO - FROM);
  paint.drawImage(word, sceneLeft + word.width * (0.72 - 2.12 * t), sceneTop + sceneHeight * 0.39);
  paint.globalCompositeOperation = "destination-out";
  plane(10, 1);
  paint.drawImage(town, sceneLeft, sceneTop, sceneWidth, sceneHeight);

  // Night is falling over the word as over everything else.
  ctx.globalAlpha = 0.9 * fade * (1 - 0.4 * Math.min(1, progress / 0.3));
  ctx.drawImage(scratch, 0, 0, width, height);
  ctx.globalAlpha = 1;
}

export type BehindWordAssets = Assets;
