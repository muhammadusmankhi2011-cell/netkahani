import { hubTop } from "./stops";

/** The tour has reached the Intermission: light up the choices and put the keyboard on the first one. */
export function arriveAtHub() {
  const hub = document.getElementById("intermission");
  if (!hub) return;
  window.scrollTo({ top: hubTop(), behavior: "instant" });
  hub.dataset.arrived = "true";
  // Not a focus trap: Tab simply carries on from here, in page order.
  hub.querySelector<HTMLElement>("[data-first-choice]")?.focus({ preventScroll: true });
}

/** "Skip to the end": a short fade through midnight, a jump, and the fade lifts. No slow scroll. */
export async function jumpToHub() {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) return arriveAtHub();
  const curtain = document.createElement("div");
  curtain.setAttribute("aria-hidden", "true");
  curtain.style.cssText = "position:fixed;inset:0;z-index:90;background:#0b1020;opacity:0";
  document.body.append(curtain);
  const fade = (to: number, ms: number) => curtain.animate({ opacity: to }, { duration: ms, easing: "ease", fill: "forwards" }).finished;
  try {
    await fade(1, 180);
    arriveAtHub();
    // Sections around the landing spot settle into their real heights; land on it again once they have.
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    window.scrollTo({ top: hubTop(), behavior: "instant" });
    await fade(0, 260);
  } finally {
    curtain.remove();
  }
}
