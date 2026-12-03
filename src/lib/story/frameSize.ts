/**
 * Which frame files suit this screen. No imports, so the frame builder (Node) can load it too.
 *
 * The frames are 16:10 and cover the screen, so a window needs max(width, height x 1.6) CSS pixels of
 * picture, times its pixel density (more than 2 is not worth the memory). We take the first size within
 * 10% of that, and never more than the largest: on an Intel MacBook, 3600 wide could not keep 60 frames
 * a second and 2880 could (PLAN.md, 2026-12-03).
 */
export const FRAME_SIZES = [1920, 2880] as const;
/** The optional sharpest set, only for ?quality=ultra and only if it was built on this computer. */
export const ULTRA_SIZE = 3600;

/** Pictures kept decoded, limited by memory: a decoded picture takes width x height x 4 bytes. */
export const DECODED_LIMIT_BYTES = 340e6;

/** How many screen pixels of picture a window needs across. */
export const neededWidth = (cssWidth: number, cssHeight: number, pixelRatio: number) => Math.max(cssWidth, cssHeight * 1.6) * Math.min(pixelRatio || 1, 2);

export function frameSize(cssWidth: number, cssHeight: number, pixelRatio: number, ultra = false): number {
  const sizes: readonly number[] = ultra ? [...FRAME_SIZES, ULTRA_SIZE] : FRAME_SIZES;
  const needed = neededWidth(cssWidth, cssHeight, pixelRatio);
  return sizes.find((size) => size >= needed * 0.9) ?? sizes[sizes.length - 1];
}

export const decodedBytes = (width: number) => width * width * 0.625 * 4;

export const decodedBudget = (width: number) => Math.min(24, Math.max(8, Math.floor(DECODED_LIMIT_BYTES / decodedBytes(width))));
