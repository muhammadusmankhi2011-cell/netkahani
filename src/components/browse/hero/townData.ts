/**
 * Positions shared by the town at dusk (TownLayers, CinemaHall) and the
 * night-lights plane that fades in on scroll (NightLights). Keeping them in
 * one place means a window lit at night is always exactly over the window
 * drawn at dusk, even though the two are separate SVGs.
 * All numbers are in the scene's 1600 x 900 viewBox.
 */

// [x, y, lit at dusk]. Windows that are dark at dusk switch on as you scroll,
// so the street visibly "wakes up" as night falls.
export const WINDOWS: Array<[number, number, boolean]> = [
  // Left havelis
  [392, 640, false], [440, 640, true],
  [490, 590, false], [586, 590, true], [490, 640, true], [540, 640, false], [586, 640, false],
  // Right havelis
  [985, 600, true], [1074, 600, false], [985, 650, false], [1030, 650, true], [1074, 650, false],
  [1110, 664, false], [1150, 664, true], [1196, 664, false],
];

// Top-left corner of each jharokha (a small projecting balcony window).
export const JHAROKHAS: Array<[number, number]> = [[512, 588], [1006, 590]];

// Marquee bulbs: one row along the top edge and one along the bottom.
export const MARQUEE_BULBS: number[] = Array.from({ length: 28 }, (_, i) => 638 + i * 12);

// Festival light strings: [start, sag control point, end], hung from the
// cinema's tower down to the haveli rooftops on both sides.
type Point = [number, number];
export const LIGHT_STRINGS: Array<[Point, Point, Point]> = [
  [[750, 452], [600, 566], [474, 562]],
  [[850, 452], [980, 566], [1094, 568]],
];

// Bulb colours cycle like a real string of fairy lights.
export const BULB_COLOURS = ["#ffd27a", "#ff8a6b", "#9fe0c8", "#ffd27a", "#f7a8c8"];

/** Points spaced along a quadratic curve (the sag of a hanging wire). */
export function bulbsAlong([p0, c, p1]: [Point, Point, Point], count: number): Point[] {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 1) / (count + 1);
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const d = t * t;
    return [a * p0[0] + b * c[0] + d * p1[0], a * p0[1] + b * c[1] + d * p1[1]];
  });
}
