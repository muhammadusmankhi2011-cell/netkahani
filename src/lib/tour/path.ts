/**
 * The Autopilot's route as plain arithmetic: "where should the page be, this many seconds in?".
 *
 * The page moves at one cruising speed (pixels a second) from the first stop to the last. Three things
 * bend that straight line, all of them smooth:
 *  - the start and the end ease in and out over `ramp` seconds;
 *  - at a stop with a `pause`, the speed dips gently (a cosine-shaped dip `dip` seconds wide) and the
 *    tour spends exactly `pause` extra seconds there;
 *  - nothing else. Between stops the speed is the same whatever the chapter's height.
 */

/** `y`: scroll position. `pause`: extra seconds to linger around this stop. `id`: the part that begins here. */
export type Stop = { y: number; pause: number; id?: string };

export type RouteOptions = {
  /** How long the whole route should take. Used to find the cruising speed, unless `cruise` is given. */
  seconds: number;
  ramp: number;
  dip: number;
  /** A cruising speed to keep (px/s). The tour fixes it once, so re-measuring the page later never jolts it. */
  cruise?: number;
};

export type Route = { duration: number; cruise: number; at: (time: number) => number; part: (time: number) => string };

export function buildRoute(stops: readonly Stop[], options: RouteOptions): Route {
  // Drop stops that would mean standing still or turning back (a chapter that did not load, say).
  const kept: Stop[] = [];
  for (const stop of stops) if (kept.length === 0 || stop.y > kept[kept.length - 1].y + 1) kept.push(stop);
  if (kept.length < 2) return { duration: 0, cruise: 0, at: () => kept[0]?.y ?? 0, part: () => kept[0]?.id ?? "" };

  const y0 = kept[0].y;
  const distance = kept[kept.length - 1].y - y0;
  // Pauses only between the ends: the ends already ease.
  const dips = kept.slice(1, -1).filter((stop) => stop.pause > 0 && options.dip > 0);
  const pauses = dips.reduce((sum, stop) => sum + stop.pause, 0);
  const cruise = options.cruise ?? distance / Math.max(options.seconds * 0.3, options.seconds - options.ramp - pauses);
  const half = (cruise * options.dip) / 2; // half a dip's width, in pixels

  /** Seconds at cruising speed (before the end ramps) to reach `s` pixels along the route. */
  const tau = (s: number) => {
    let extra = 0;
    for (const stop of dips) {
      // The dip adds `pause` seconds in total, spread as a cosine bump around the stop.
      const x = s - (stop.y - y0);
      const covered = x <= -half ? 0 : x >= half ? 2 * half : x + half + (half / Math.PI) * Math.sin((Math.PI * x) / half);
      extra += (stop.pause / options.dip) * (covered / cruise);
    }
    return s / cruise + extra;
  };
  const tauEnd = tau(distance);
  const ramp = Math.min(options.ramp, tauEnd);
  const duration = tauEnd + ramp;

  /** Real time to cruise time: a cosine ease-in over the first `ramp` seconds and an ease-out over the last. */
  const eased = (t: number) => {
    const soft = (u: number) => u / 2 - (ramp / (2 * Math.PI)) * Math.sin((Math.PI * u) / ramp);
    if (ramp > 0 && t < ramp) return soft(t);
    if (ramp > 0 && duration - t < ramp) return tauEnd - soft(duration - t);
    return t - ramp / 2;
  };
  /** Pixels along the route at a cruise time (tau only ever grows, so halving the range finds it). */
  const along = (target: number) => {
    let lo = 0;
    let hi = distance;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2;
      if (tau(mid) < target) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };

  const at = (time: number) => {
    if (time <= 0) return y0;
    if (time >= duration) return kept[kept.length - 1].y;
    return y0 + along(eased(time));
  };
  const part = (time: number) => {
    if (time >= duration) return kept[kept.length - 1].id ?? "";
    const y = at(time) + 0.5;
    let i = 0;
    while (i < kept.length - 1 && y >= kept[i + 1].y) i++;
    return kept[i].id ?? "";
  };
  return { duration, cruise, at, part };
}
