/**
 * The street camera as plain arithmetic, shared by three places that must agree: the live planes
 * (CameraPlane), the frame builder (scripts/frames.mjs) and the canvas that plays the frames back.
 * No imports, so Node can load this file directly.
 */

/** The camera pushes from this progress to this one. Keep equal to PHASE.push in timeline.ts. */
export const PUSH = [0.07, 0.45] as const;
/** How much the town has grown by the end of the push. */
export const TOWN_ZOOM = 10;
/** The door's height above the foot of the scene, as a share of the scene's height. */
export const DOOR_UP = 0.232;

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** How far the camera has walked (0 to 1). It gathers pace as it nears the door. */
export function cameraAt(progress: number): number {
  return clamp01((progress - PUSH[0]) / (PUSH[1] - PUSH[0])) ** 1.7;
}

export const townScale = (e: number) => TOWN_ZOOM ** e;

/** Where the door is (pixels from the top) in a window of this size, once the camera has walked `e`. */
export function doorY(e: number, width: number, height: number): number {
  const start = height - DOOR_UP * Math.max(height, (width * 9) / 16);
  return start + (height / 2 - start) * e;
}

/** The two frames either side of `progress`, and how far to fade from the first into the second. */
export function framePair(positions: readonly number[], progress: number): { a: number; b: number; mix: number } {
  const last = positions.length - 1;
  if (progress <= positions[0]) return { a: 0, b: 0, mix: 0 };
  if (progress >= positions[last]) return { a: last, b: last, mix: 0 };
  let low = 0;
  let high = last;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (positions[middle] <= progress) low = middle;
    else high = middle;
  }
  const t = (progress - positions[low]) / (positions[high] - positions[low]);
  // Hold each picture near its own spot and cross over in the middle, so resting between two
  // frames rarely shows both at once.
  const s = clamp01((t - 0.2) / 0.6);
  return { a: low, b: high, mix: s * s * (3 - 2 * s) };
}

/**
 * Where to draw a frame so the door lands exactly where the live camera has it. The frame was
 * rendered with the camera at `frameAt` in a `fw` x `fh` window; the screen is `cw` x `ch` with
 * the camera at `liveAt`. The frame covers the screen like background-size: cover and is then
 * stretched about the door by however much the camera has moved on since it was rendered.
 */
export function framePlace(frameAt: number, liveAt: number, fw: number, fh: number, cw: number, ch: number) {
  const cover = Math.max(cw / fw, ch / fh);
  const frameDoor = doorY(cameraAt(frameAt), fw, fh);
  const liveDoor = doorY(cameraAt(liveAt), fw, fh);
  // Where the door sits on this screen: the same share of the height as in the frame, as far as covering allows.
  const screenDoor = liveDoor * cover + (liveDoor / fh) * (ch - fh * cover);
  const scale = cover * (townScale(cameraAt(liveAt)) / townScale(cameraAt(frameAt)));
  return { x: cw / 2 - (fw / 2) * scale, y: screenDoor - frameDoor * scale, width: fw * scale, height: fh * scale };
}
