import type { ReactNode } from "react";

/**
 * Shared pieces for the illustrated genre scenes.
 *
 * A scene is a few layers (planes), back to front. Each plane is a full-size
 * SVG with the same 1600 x 600 viewBox and cropping, so the planes line up
 * exactly. `depth` says how far a plane drifts on scroll in the home page's
 * scene bands (positive = far, moves slower than the page; negative = near).
 * Genre pages show the same planes still.
 *
 * Ids inside scenes are prefixed per scene (nk-th-, nk-cd-, …) because
 * inline SVG ids are global to the page. Gradients may be shared between a
 * scene's planes; patterns and clips stay inside the plane that uses them.
 * Religious imagery is out (CLAUDE.md): no domes, minarets or crescents.
 */

/**
 * Scroll-linked motion for a plane on the home page's chapter scenes, from
 * the moment the scene enters the screen (first value) to when it leaves
 * (second). x and y are % of the plane's own size; scale and opacity are
 * plain numbers. This is each scene's signature: the truck drives, the kites
 * rise, the projector warms up. Still scenes (genre headers, phones, reduced
 * motion) ignore it and show the plane at rest (x/y 0, scale 1, opacity 1).
 */
export type SceneMove = {
  x?: [number, number];
  y?: [number, number];
  scale?: [number, number];
  opacity?: [number, number];
};

export type SceneLayer = { depth: number; art: ReactNode; move?: SceneMove };

export function Plane({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice" overflow="visible" aria-hidden="true" focusable="false" className="absolute inset-0 size-full">
      {children}
    </svg>
  );
}

/**
 * A small seeded random generator (a linear congruential one). Stars and rain
 * come out the same on every render, so server and browser always agree.
 */
export function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

/** Points of a few stars, from a seed, inside a box. */
export function stars(seed: number, count: number, box: [number, number, number, number]): Array<[number, number, number]> {
  const next = seeded(seed);
  const [x, y, w, h] = box;
  return Array.from({ length: count }, () => [Math.round(x + next() * w), Math.round(y + next() * h), 0.8 + next() * 1.2]);
}

/**
 * The two glow effects the reused hero drawings (truck, chai stall) refer
 * to. The hero defines them too, but genre pages have no hero, and a missing
 * filter hides the whole shape in Chrome. Same ids and contents as HeroDefs,
 * so a second copy on the home page is harmless.
 */
export function HeroGlowDefs() {
  return (
    <defs>
      <radialGradient id="nk-lantern-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd27a" stopOpacity="0.9" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
      <filter id="nk-bloom" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="12" result="glow" />
        <feMerge>
          <feMergeNode in="glow" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}
