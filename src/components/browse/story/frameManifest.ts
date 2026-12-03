import { FRAME_SIZES, ULTRA_SIZE } from "@/lib/story/frameSize";
import data from "./frames.json";

/** The frames scripts/frames.mjs built: their layout size, their camera positions, and their addresses. */
export const FRAMES = data;
export const frameUrl = (size: number, index: number) => `/frames/${size}/${String(index).padStart(3, "0")}.jpg?v=${data.version}`;
const lobbyUrl = (size: number, wide: boolean) => `/frames/${size}/lobby${wide ? "-wide" : ""}.jpg?v=${data.version}`;

/** For <source srcSet>: the browser picks the file that suits the screen. */
export const frameSrcSet = (index: number) => FRAME_SIZES.map((size) => `${frameUrl(size, index)} ${size}w`).join(", ");
export const lobbySrcSet = (wide: boolean) => FRAME_SIZES.map((size) => `${lobbyUrl(size, wide)} ${size}w`).join(", ");

/** True when `npm run frames` built the optional sharpest set on this computer (next.config.ts). */
export const HAS_ULTRA_FRAMES = process.env.NEXT_PUBLIC_ULTRA_FRAMES === String(ULTRA_SIZE);
