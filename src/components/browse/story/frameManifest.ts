import data from "./frames.json";

/** The frames scripts/frames.mjs built: their size, their camera positions, and their addresses. */
export const FRAMES = data;
export const frameUrl = (index: number) => `/frames/${String(index).padStart(3, "0")}.webp?v=${data.version}`;
export const LOBBY_URL = `/frames/lobby.webp?v=${data.version}`;
