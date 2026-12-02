import type { Stop } from "@/lib/tour/path";
import { progressForCard } from "../story/timeline";

/**
 * Where the Autopilot goes, read from the page as it is now. `seconds` are shares of the whole tour
 * (they are stretched to TOUR_SECONDS), so a bigger number means "spend longer getting here".
 * `linger` near 0 means slow right down on arrival.
 */
export const TOUR_SECONDS = 32;

/** Chapters after the lobby, by the names the side rail uses. A chapter that is not on the page is skipped. */
const CHAPTERS = ["booth", "action", "drama", "classics", "adventure", "family", "after-dark"];
const CARDS = 5;

const find = (id: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-rail="${id}"]`)].find((el) => el.getClientRects().length > 0) ?? document.getElementById(id);

const topOf = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

export function hubTop(): number {
  const hub = document.getElementById("intermission");
  const end = document.documentElement.scrollHeight - window.innerHeight;
  return hub ? Math.min(end, Math.max(0, topOf(hub))) : end;
}

export function tourStops(from: number): Stop[] {
  const stops: Stop[] = [{ y: from, seconds: 0, linger: 0 }];
  const track = find("street");
  const distance = track ? track.offsetHeight - window.innerHeight : 0;
  // The pinned story (desktop): stop at each line of the walk, at the door, and on each of tonight's picks.
  if (track && distance > window.innerHeight) {
    const at = (progress: number, seconds: number, linger: number) => stops.push({ y: topOf(track) + progress * distance, seconds, linger });
    at(0.165, 3, 0.25); // "Tonight."
    at(0.23, 2, 0.25); // the count
    at(0.29, 2, 0.25); // tonight's number one
    at(0.4, 3, 0.35); // the door
    at(progressForCard(0, CARDS), 3, 0.15);
    for (let card = 1; card < CARDS; card++) at(progressForCard(card, CARDS), 1.4, 0.15);
    at(1, 1, 0.7);
  }
  for (const id of CHAPTERS) {
    const el = find(id);
    if (el) stops.push({ y: topOf(el) - 64, seconds: 2.2, linger: 0.4 });
  }
  stops.push({ y: hubTop(), seconds: 3.5, linger: 0 });
  return stops;
}
