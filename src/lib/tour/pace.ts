/**
 * THE AUTOPILOT'S PACE. Change the tour's speed here and nowhere else.
 *
 * The tour moves down the page at ONE even speed, worked out from the page itself: the whole distance
 * divided by the time it may take. So a tall chapter simply takes longer than a short one, and the
 * speed you feel stays the same from the street to the last chapter. (Before, every part got a fixed
 * number of seconds whatever its height, so the short opening crawled and the tall chapters at the end
 * raced past.)
 *
 * Each line is one stop of the tour, in order. `pause` is extra time (seconds) spent easing gently
 * through that stop, for parts with something to read. A stop that is not on the page is left out.
 *
 * `story`: a point of the opening story (0 to 1, see components/browse/story/timeline.ts).
 * `chapter`: a section further down, by its side-rail name or id.
 */
export type Part = { id: string; pause?: number } & ({ story: number } | { chapter: string } | { top: true });

export const PACE: Part[] = [
  // The walk up the street (the pinned story: wide screens only).
  { id: "opening", top: true },
  { id: "tonight", story: 0.165 },
  { id: "count", story: 0.23 },
  { id: "number-one", story: 0.29, pause: 0.6 }, // today's number one poster
  { id: "doors", story: 0.4 },
  // Tonight's five picks (the card stage runs from 0.58 to 0.96 of the story): a moment on each card.
  { id: "pick-1", story: 0.58, pause: 0.8 },
  { id: "pick-2", story: 0.675, pause: 0.8 },
  { id: "pick-3", story: 0.77, pause: 0.8 },
  { id: "pick-4", story: 0.865, pause: 0.8 },
  { id: "pick-5", story: 0.96, pause: 0.8 },
  { id: "lobby-end", story: 1 },
  // The chapters.
  { id: "booth", chapter: "booth", pause: 1.2 }, // the coming-soon trailer
  { id: "action", chapter: "action" },
  { id: "drama", chapter: "drama" },
  { id: "classics", chapter: "classics" },
  { id: "poster-wall", chapter: "classics-wall", pause: 0.8 },
  { id: "adventure", chapter: "adventure" },
  { id: "family", chapter: "family" },
  { id: "after-dark", chapter: "after-dark" },
];

/** The whole tour at 1x, start to Intermission, on the screen it starts on. */
export const TOUR_SECONDS = 85;
/** Gentle easing, at the very start and the very end only. */
export const RAMP_SECONDS = 2;
/** How long the slow-down around a pause lasts. A longer dip is gentler but blurs into its neighbours. */
export const DIP_SECONDS = 1.6;
