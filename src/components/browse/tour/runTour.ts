import { buildRoute } from "@/lib/tour/path";
import { DIP_SECONDS, RAMP_SECONDS, TOUR_SECONDS } from "@/lib/tour/pace";
import { tourStops } from "./stops";

/**
 * Drives one tour: a single animation-frame loop that moves the clock and puts the page where the
 * route says. Scrolling the page is all it does, so the story, the canvas, the side rail and every
 * beat behave exactly as they do under your own hand.
 *
 * Any wheel, touch, click or key hands control straight back. The one exception is working the tour's
 * own control bar: its buttons can be clicked, and Tab, Shift, Enter and Space pressed on it.
 */
const BAR_KEYS = ["Tab", "Shift", "Enter", " "];
export type TourControls = { paused: boolean; speed: 1 | 2 };

export function runTour(controls: () => TourControls, onEnd: (reason: "arrived" | "taken-over") => void): () => void {
  const root = document.documentElement;
  const from = window.scrollY;
  // The pace is set in lib/tour/pace.ts. Tests set data-tour-seconds to ask for a shorter tour; the ramps and
  // pauses shrink with it.
  const seconds = Number(root.dataset.tourSeconds) || TOUR_SECONDS;
  const scale = seconds / TOUR_SECONDS;
  // The cruising speed is worked out once, from the page as it is when the tour starts. Later looks at the
  // page (chapters further down settling to their real height) only move the stops, never the speed, so the
  // page can never jump under the viewer; the tour just ends a little sooner or later.
  let cruise: number | undefined;
  const plan = () => {
    const next = buildRoute(tourStops(from, scale), { seconds, ramp: RAMP_SECONDS * scale, dip: DIP_SECONDS * scale, cruise });
    if (next.cruise > 0) cruise ??= next.cruise;
    return next;
  };
  // Content that settles above the screen must not nudge the page while we are the ones scrolling.
  const anchoring = root.style.overflowAnchor;
  root.style.overflowAnchor = "none";

  let route = plan();
  delete root.dataset.tourAt;
  let clock = 0;
  let last = performance.now();
  let frames = 0;
  const passed = new Set<string>();
  let expected = from;
  let raf = 0;
  let over = false;

  const stop = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    root.style.overflowAnchor = anchoring;
    events.forEach((name) => window.removeEventListener(name, hands, true));
  };
  const end = (reason: "arrived" | "taken-over") => {
    stop();
    onEnd(reason);
  };

  const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  const hands = (event: Event) => {
    const onBar = (event.target as Element | null)?.closest?.("[data-autopilot-bar]");
    // Arrows, Page Down, Home, Escape and the rest take over even while the bar has focus.
    if (onBar && !(event instanceof KeyboardEvent && !BAR_KEYS.includes(event.key))) return;
    end("taken-over");
  };
  events.forEach((name) => window.addEventListener(name, hands, { capture: true, passive: true }));

  const tick = (now: number) => {
    // A long stall (a busy moment, a hidden tab) must not turn into a leap: the clock moves 50 ms at most.
    const step = Math.min(50, now - last) / 1000;
    last = now;
    const { paused, speed } = controls();
    // Something else moved the page (the scrollbar was dragged): that is a hand on the wheel too.
    if (Math.abs(window.scrollY - expected) > 120) return end("taken-over");
    if (!paused) {
      clock += step * speed;
      // Sections far down get their real height as we approach, so look at the page again now and then.
      // But not once the last slow-down has begun: the end must stay put, or a page that is still settling
      // could keep pushing the finish away. (On arrival the hub is landed on exactly, so a few pixels are fine.)
      if (++frames % 30 === 0 && clock < route.duration - (RAMP_SECONDS * scale + 1)) route = plan();
      // Which part of the tour this is, for tests and for anyone watching in the developer tools.
      // Only ever forwards: a chapter above can settle a little taller, pushing the next one's start just
      // ahead of us again, and the label should not flicker back for that.
      const part = route.part(clock);
      if (root.dataset.tourAt !== part && !passed.has(part)) {
        if (root.dataset.tourAt) passed.add(root.dataset.tourAt);
        root.dataset.tourAt = part;
      }
      const target = route.at(clock);
      expected += Math.max(-160, Math.min(160, target - expected));
      window.scrollTo({ top: expected, behavior: "instant" });
      expected = window.scrollY;
      // Arrived: on the spot, or (if the page cannot scroll quite that far) a moment after the time is up.
      if (clock >= route.duration && (Math.abs(target - expected) < 2 || clock >= route.duration + 1.5)) return end("arrived");
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return stop;
}
