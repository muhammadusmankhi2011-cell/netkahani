import { OPENING_SECONDS_UNPINNED, PACE, type Part } from "@/lib/tour/pace";
import type { Stop } from "@/lib/tour/path";

/**
 * Where the Autopilot goes, read from the page as it is now. The timing is not here: it is the table in
 * lib/tour/pace.ts.
 */
const find = (id: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-rail="${id}"]`)].find((el) => el.getClientRects().length > 0) ?? document.getElementById(id);

const topOf = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

export function hubTop(): number {
  const hub = document.getElementById("intermission");
  const end = document.documentElement.scrollHeight - window.innerHeight;
  return hub ? Math.min(end, Math.max(0, topOf(hub))) : end;
}

export function tourStops(from: number): Stop[] {
  const track = find("street");
  const distance = track ? track.offsetHeight - window.innerHeight : 0;
  const pinned = Boolean(track) && distance > window.innerHeight;

  /** Where a part starts on the page, or null if this page does not have it. */
  const placeOf = (part: Part): number | null => {
    if ("top" in part) return from;
    if ("story" in part) return pinned ? topOf(track!) + part.story * distance : null;
    const el = find(part.chapter);
    return el ? topOf(el) - 64 : null;
  };

  const stops: Stop[] = [];
  // A stop's `seconds` is the travel from the stop before, which is the time given to the part before.
  let seconds = 0;
  for (const part of PACE) {
    const y = placeOf(part);
    if (y === null) continue;
    stops.push({ y, seconds, linger: part.linger, id: part.id });
    seconds = "top" in part && !pinned ? OPENING_SECONDS_UNPINNED : part.seconds;
  }
  stops.push({ y: hubTop(), seconds, linger: 0, id: "intermission" });
  return stops;
}
