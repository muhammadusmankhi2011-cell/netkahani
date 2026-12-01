import type { SceneLayer } from "./scene-kit";
import { MountainsDawnArt } from "./MountainsDawnArt";

/** The mountains were drawn as one picture, so they move as a single plane that settles in. */
export const MOUNTAINS_DAWN: SceneLayer[] = [{ depth: 14, art: <MountainsDawnArt />, move: { scale: [1.14, 1] } }];
