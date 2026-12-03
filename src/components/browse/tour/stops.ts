import { PACE, type Part } from "@/lib/tour/pace";
import type { Stop } from "@/lib/tour/path";

/**
 * Where the Autopilot goes, read from the page as it is now. Only places and pauses: the time each part
 * takes follows from its height (lib/tour/path.ts). `pauseScale` shrinks the pauses with a shortened tour.
 */
const find = (id: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-rail="${id}"]`)].find((el) => el.getClientRects().length > 0) ?? document.getElementById(id);

const topOf = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

export function hubTop(): number {
  const hub = document.getElementById("intermission");
  const end = document.documentElement.scrollHeight - window.innerHeight;
  return hub ? Math.min(end, Math.max(0, topOf(hub))) : end;
}

export function tourStops(from: number, pauseScale = 1): Stop[] {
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
  for (const part of PACE) {
    const y = placeOf(part);
    if (y !== null) stops.push({ y, pause: (part.pause ?? 0) * pauseScale, id: part.id });
  }
  stops.push({ y: hubTop(), pause: 0, id: "intermission" });
  return stops;
}
