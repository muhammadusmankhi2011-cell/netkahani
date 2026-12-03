/**
 * THE AUTOPILOT'S PACE. Change the tour's speed here and nowhere else.
 *
 * Each line is one part of the tour, in order. `seconds` is how long the tour spends on that part:
 * from where it starts until the next part starts. So every chapter gets its own time, however tall
 * it is on the page. `linger` is how fast the tour passes the start of the part: near 0 it almost
 * stops to look, near 1 it sails through. A part that is not on the page is left out.
 *
 * `story`: a point of the opening story (0 to 1, see components/browse/story/timeline.ts).
 * `chapter`: a section further down, by its side-rail name or id.
 */
export type Part = { id: string; seconds: number; linger: number } & ({ story: number } | { chapter: string } | { top: true });

export const PACE: Part[] = [
  // The walk up the street (the pinned story: wide screens only).
  { id: "opening", top: true, seconds: 3.5, linger: 0 },
  { id: "tonight", story: 0.165, seconds: 3, linger: 0.25 },
  { id: "count", story: 0.23, seconds: 3, linger: 0.25 },
  { id: "number-one", story: 0.29, seconds: 6, linger: 0.25 }, // slow: up to the theater doors
  { id: "doors", story: 0.4, seconds: 6, linger: 0.2 }, // slow: through the doors, into the light
  // Tonight's five picks (the card stage runs from 0.58 to 0.96 of the story).
  { id: "pick-1", story: 0.58, seconds: 2.5, linger: 0.15 },
  { id: "pick-2", story: 0.675, seconds: 2.5, linger: 0.15 },
  { id: "pick-3", story: 0.77, seconds: 2.5, linger: 0.15 },
  { id: "pick-4", story: 0.865, seconds: 2.5, linger: 0.15 },
  { id: "pick-5", story: 0.96, seconds: 1.5, linger: 0.15 },
  { id: "lobby-end", story: 1, seconds: 3, linger: 0.7 },
  // The chapters.
  { id: "booth", chapter: "booth", seconds: 6, linger: 0.4 },
  { id: "action", chapter: "action", seconds: 6, linger: 0.4 },
  { id: "drama", chapter: "drama", seconds: 6, linger: 0.4 },
  { id: "classics", chapter: "classics", seconds: 5, linger: 0.4 },
  { id: "poster-wall", chapter: "classics-wall", seconds: 7, linger: 0.2 }, // slow: the poster wall
  { id: "adventure", chapter: "adventure", seconds: 6, linger: 0.4 },
  { id: "family", chapter: "family", seconds: 6, linger: 0.4 },
  { id: "after-dark", chapter: "after-dark", seconds: 6, linger: 0.4 },
];

/** Without the pinned story (phones), the first part covers the whole top of the page. */
export const OPENING_SECONDS_UNPINNED = 7;

/** The whole tour on a wide screen with every chapter, at 1x. */
export const TOUR_SECONDS = PACE.reduce((sum, part) => sum + part.seconds, 0);
