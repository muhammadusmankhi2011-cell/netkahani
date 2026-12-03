import { LOBBY_SIZES, SHAPES, sizesFor, WIDE_FROM, type Built, type Shape } from "@/lib/story/frameSize";
import data from "./frames.json";
import { PINNED_QUERY } from "./timeline";

/** The frames scripts/frames.mjs built: their camera positions and their addresses. */
export const FRAMES = data;
/** Which shapes have the optional 3600 set on this computer (next.config.ts looks). */
export const BUILT_3600: Built = {
  tall: process.env.NEXT_PUBLIC_ULTRA_FRAMES?.includes("tall") ?? false,
  wide: process.env.NEXT_PUBLIC_ULTRA_FRAMES?.includes("wide") ?? false,
};
export const frameUrl = (shape: Shape, size: number, index: number) => `/frames/${SHAPES[shape].folder}${size}/${String(index).padStart(3, "0")}.jpg?v=${data.version}`;

/** For <source>: which windows get the wide pictures. */
export const WIDE_QUERY = `${PINNED_QUERY} and (min-aspect-ratio: ${WIDE_FROM * 5}/5)`;
export const frameSrcSet = (shape: Shape, index: number) => sizesFor(shape, BUILT_3600).map((size) => `${frameUrl(shape, size, index)} ${size}w`).join(", ");
export const lobbySrcSet = (shape: Shape) => LOBBY_SIZES.map((size) => `/frames/lobby/${shape}-${size}.jpg?v=${data.version} ${size}w`).join(", ");


