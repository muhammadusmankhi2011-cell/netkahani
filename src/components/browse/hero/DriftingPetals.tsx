import type { CSSProperties } from "react";

/**
 * Marigold petals drifting down through the hero. Plain HTML, animated by
 * CSS transforms only (globals.css: .nk-petal-fall / .nk-petal), so the
 * browser can run them on the compositor at 60fps without JavaScript.
 *
 * Each petal: x position (%), size (px), fall time (s), start offset (s,
 * negative so petals are already mid-air on load), sideways drift (px), and
 * colour. Fixed values, so the server and browser render the same thing.
 */
const PETALS: Array<[x: number, size: number, fall: number, delay: number, drift: number, colour: string]> = [
  [8, 11, 19, -3, 60, "gold"], [17, 8, 23, -14, -40, "orange"], [29, 13, 17, -8, 80, "gold"],
  [38, 9, 25, -20, 50, "orange"], [47, 12, 21, -5, -70, "gold"], [55, 7, 27, -11, 40, "orange"],
  [63, 14, 18, -16, 90, "gold"], [71, 9, 22, -2, -50, "orange"], [79, 12, 20, -9, 70, "gold"],
  [86, 8, 26, -18, -30, "orange"], [93, 11, 19, -12, 60, "gold"], [24, 16, 15, -6, 110, "orange"],
  [68, 17, 16, -13, -90, "gold"], [52, 10, 24, -22, 30, "gold"],
];

export function DriftingPetals() {
  return (
    // container-type: size lets the fall distance use cqh (% of this box's
    // height), so petals cross the whole hero at any screen size.
    // Hidden on phones and under reduced motion: the still scene has its own petals.
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden overflow-hidden [container-type:size] md:block motion-reduce:hidden">
      {PETALS.map(([x, size, fall, delay, drift, colour], i) => (
        <span
          key={i}
          className="nk-petal-fall absolute top-0"
          style={
            {
              left: `${x}%`,
              "--fall": `${fall}s`,
              "--delay": `${delay}s`,
              "--drift": `${drift}px`,
            } as CSSProperties
          }
        >
          <span
            className={`nk-petal block ${colour === "gold" ? "bg-linear-135 from-[#ffd36a] to-[#ffa02e]" : "bg-linear-135 from-[#ffae5a] to-[#ff6a3d]"}`}
            style={{ width: size, height: size * 1.35, animationDuration: `${3 + (i % 4)}s` }}
          />
        </span>
      ))}
    </div>
  );
}
