/**
 * Which frame files suit this screen. No imports, so the frame builder (Node) can load it too.
 *
 * Two shapes, so no window shows a cropped, over-zoomed street: "tall" (16:10, a full-screen MacBook)
 * and "wide" (2:1, the usual browser window once its toolbar takes some height). Frames cover the
 * window, so it needs max(width, height x shape) CSS pixels of picture, times its pixel density
 * (more than 2 is not worth the memory). We take the first width that is not stretched by more than
 * 2%, and never more than the largest.
 *
 * 3600 is built separately (FRAME_SIZES=3600 npm run frames); only the wide set is in git. Measured on an Intel MacBook (PLAN.md, 2026-12-03):
 * the 2:1 shape (6.5 million pixels) keeps up, so wide windows use it by themselves; the 16:10 shape
 * (8.1 million) does not, so it is only used with ?quality=ultra.
 */
export const SHAPES = {
  /** width and height are the layout the camera maths uses, not the files' pixels. */
  tall: { width: 1600, height: 1000, sizes: [1920, 2880], folder: "" },
  wide: { width: 1600, height: 800, sizes: [2880], folder: "wide-" },
} as const;
export type Shape = keyof typeof SHAPES;

/** The optional sharpest width. */
export const ULTRA_SIZE = 3600;
/** Which shapes have the 3600 set on this computer. */
export type Built = Partial<Record<Shape, boolean>>;
/** Windows at least this wide for their height use the wide frames. Keep equal to the CSS media query. */
export const WIDE_FROM = 1.8;
/** The lobby is one still picture, so it can be as sharp as any screen needs. */
export const LOBBY_SIZES = [1920, 2880, 3600] as const;

/** Pictures kept decoded, limited by memory: a decoded picture takes width x height x 4 bytes. */
export const DECODED_LIMIT_BYTES = 340e6;

export const shapeFor = (cssWidth: number, cssHeight: number): Shape => (cssWidth / cssHeight >= WIDE_FROM ? "wide" : "tall");

/** How many screen pixels of picture a window needs across. */
export const neededWidth = (cssWidth: number, cssHeight: number, pixelRatio: number, shape: Shape) =>
  Math.max(cssWidth, (cssHeight * SHAPES[shape].width) / SHAPES[shape].height) * Math.min(pixelRatio || 1, 2);

/** The widths this computer may use by itself (or, with `ultra`, when asked) for one shape. */
export const sizesFor = (shape: Shape, built: Built = {}, ultra = false): number[] =>
  built[shape] && (shape === "wide" || ultra) ? [...SHAPES[shape].sizes, ULTRA_SIZE] : [...SHAPES[shape].sizes];

export function frameSize(cssWidth: number, cssHeight: number, pixelRatio: number, built: Built = {}, ultra = false): { shape: Shape; size: number } {
  const shape = shapeFor(cssWidth, cssHeight);
  const sizes = sizesFor(shape, built, ultra);
  const needed = neededWidth(cssWidth, cssHeight, pixelRatio, shape);
  return { shape, size: sizes.find((size) => size >= needed * 0.98) ?? sizes[sizes.length - 1] };
}

export const decodedBytes = (size: number, shape: Shape) => ((size * size * SHAPES[shape].height) / SHAPES[shape].width) * 4;

export const decodedBudget = (size: number, shape: Shape) => Math.min(24, Math.max(8, Math.floor(DECODED_LIMIT_BYTES / decodedBytes(size, shape))));
