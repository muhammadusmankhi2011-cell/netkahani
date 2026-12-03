/**
 * The Autopilot's route as plain arithmetic: "where should the page be, this many seconds in?".
 * The page is asked to be at each stop after that stop's share of the time. Between stops it follows
 * a smooth curve that slows down at the beats and runs faster between them, and never goes backwards.
 */

/** `y`: scroll position. `seconds`: travel time from the stop before. `linger`: 0 stands still there, 1 sails through. */
/** `id`: the part of the tour that begins at this stop. */
export type Stop = { y: number; seconds: number; linger: number; id?: string };

export type Route = { duration: number; at: (time: number) => number; part: (time: number) => string };

export function buildRoute(stops: readonly Stop[], totalSeconds: number): Route {
  // Drop stops that would mean standing still or turning back (a chapter that did not load, say).
  const kept: Stop[] = [];
  for (const stop of stops) if (kept.length === 0 || stop.y > kept[kept.length - 1].y + 1) kept.push(stop);
  if (kept.length < 2) return { duration: 0, at: () => kept[0]?.y ?? 0, part: () => kept[0]?.id ?? "" };

  // Stretch or squeeze the stops' times so the whole tour takes `totalSeconds`.
  const weight = kept.slice(1).reduce((sum, stop) => sum + stop.seconds, 0);
  const times = [0];
  for (const stop of kept.slice(1)) times.push(times[times.length - 1] + (stop.seconds / weight) * totalSeconds);

  const secant = (i: number) => (kept[i + 1].y - kept[i].y) / (times[i + 1] - times[i]);
  // The speed through each stop. Never above the slower of the two neighbouring stretches, which is
  // what keeps the curve from overshooting (monotone cubic interpolation).
  const slopes = kept.map((stop, i) => (i === 0 || i === kept.length - 1 ? 0 : stop.linger * Math.min(secant(i - 1), secant(i))));

  return {
    duration: totalSeconds,
    part(time) {
      let i = 0;
      while (i < kept.length - 1 && time >= times[i + 1]) i++;
      return kept[i].id ?? "";
    },
    at(time) {
      if (time <= 0) return kept[0].y;
      if (time >= totalSeconds) return kept[kept.length - 1].y;
      let i = 0;
      while (i < kept.length - 2 && time > times[i + 1]) i++;
      const span = times[i + 1] - times[i];
      const t = (time - times[i]) / span;
      const t2 = t * t;
      const t3 = t2 * t;
      return (
        (2 * t3 - 3 * t2 + 1) * kept[i].y +
        (t3 - 2 * t2 + t) * span * slopes[i] +
        (-2 * t3 + 3 * t2) * kept[i + 1].y +
        (t3 - t2) * span * slopes[i + 1]
      );
    },
  };
}
