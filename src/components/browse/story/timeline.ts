/**
 * The home page's evening, as one clock. `progress` (0 to 1) is how far you
 * have scrolled through the tall "story track" (StoryTrack). Every moment
 * below is a [start, end] slice of that clock, so the street, the doorway
 * and the lobby are timed against each other in one place.
 *
 *   street  0.00 - 0.43   sun sinks, windows and bulbs light, camera pushes in
 *   doorway 0.38 - 0.53   the door's light floods the screen, the lobby arrives out of it
 *   lobby   0.54 - 1.00   the five picks, scrubbed by scroll
 */
export type Range = readonly [number, number];

/** Where the story is pinned and scroll-driven. Keep in step with the CSS (.nk-story-track in globals.css). */
export const PINNED_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

export const PHASE = {
  /** The headline splits and leaves. */
  headline: [0.015, 0.14],
  /** Dusk deepens into night (the veil), and the town's lights come up. */
  night: [0.03, 0.3],
  bulbs: [0.05, 0.24],
  /** The camera walks towards the cinema's door. */
  push: [0.07, 0.45],
  /** The warm light from the open door fills the screen. */
  flood: [0.38, 0.44],
  /** A band of light sweeps across, hiding the join. */
  sweep: [0.42, 0.52],
  /** The street is gone behind the light; the lobby is arriving. */
  lobbyIn: [0.445, 0.53],
  streetOut: [0.46, 0.49],
  /** Scroll turns the cards: position 0 (first pick) to 4 (last). */
  cards: [0.58, 0.96],
  /** Giant TONIGHT drifts across the wall while the cards turn. */
  word: [0.46, 1],
} as const satisfies Record<string, Range>;

/**
 * The guided tour on the way to the door (TourBeats.tsx, BehindWord.tsx): a few big lines and one thing to
 * look at each, in a tight rhythm. They overlap a little on purpose. All of them are done before the door's
 * light floods the screen (PHASE.flood starts at 0.38), so none can be left on top of the doorway.
 */
export const TOUR = {
  /** "Tonight." and the doors-open line, while the marquee bulbs light. */
  tonight: [0.115, 0.22],
  /** The count of trailers waiting ticks up. */
  counter: [0.17, 0.28],
  /** Today's number one title, framed on the wall to the left. */
  poster: [0.22, 0.34],
  /** A line of giant letters slides across the sky, behind the cinema. */
  behind: [0.1, 0.4],
} as const satisfies Record<string, Range>;

/** Total scroll length of the track, in screens. The stage sticks for (this - 1) screens. */
export const TRACK_SCREENS = 7;

/** Position of the card carousel (0 to 4) for a given scroll progress. Cards dwell on each pick, then glide. */
export function cardPosition(progress: number, cards: number): number {
  const [a, b] = PHASE.cards;
  const t = Math.min(1, Math.max(0, (progress - a) / (b - a)));
  const steps = cards - 1;
  const x = t * steps;
  const whole = Math.min(steps - 1, Math.floor(x));
  const f = x - whole;
  // Smootherstep on the middle 70% of each step: a held pause at each end.
  const s = Math.min(1, Math.max(0, (f - 0.15) / 0.7));
  const eased = s * s * s * (s * (s * 6 - 15) + 10);
  return t >= 1 ? steps : whole + eased;
}

/** The scroll progress at which card `index` sits dead centre (the middle of its pause). */
export function progressForCard(index: number, cards: number): number {
  const [a, b] = PHASE.cards;
  const steps = cards - 1;
  return a + ((index / steps) * (b - a));
}
