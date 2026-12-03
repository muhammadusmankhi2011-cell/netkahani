"use client";

import { useEffect } from "react";

/** How long with nothing happening before the decorations hold still. */
const REST_AFTER_MS = 8000;
const SIGNS_OF_LIFE = ["pointermove", "pointerdown", "wheel", "keydown", "touchstart", "scroll"] as const;

/**
 * Lets the page go to sleep. While any CSS loop runs (falling petals, the scroll cue, a flicker) the
 * browser redraws 60 times a second, even if nobody is looking: wasted work and a warm laptop. After a
 * quiet spell this marks <html data-resting>, which pauses the loops (globals.css); the next movement
 * starts them again from where they stopped.
 */
export function IdleRest() {
  useEffect(() => {
    const root = document.documentElement;
    let last = performance.now();
    let timer = 0;
    // One timer that re-arms itself, so a busy stream of mouse moves costs only a number being saved.
    const check = () => {
      const quiet = performance.now() - last;
      if (quiet >= REST_AFTER_MS) {
        root.dataset.resting = "";
        timer = 0;
      } else timer = window.setTimeout(check, REST_AFTER_MS - quiet);
    };
    const wake = () => {
      last = performance.now();
      if (!timer) {
        delete root.dataset.resting;
        timer = window.setTimeout(check, REST_AFTER_MS);
      }
    };
    const options = { passive: true, capture: true };
    SIGNS_OF_LIFE.forEach((name) => window.addEventListener(name, wake, options));
    timer = window.setTimeout(check, REST_AFTER_MS);
    return () => {
      window.clearTimeout(timer);
      SIGNS_OF_LIFE.forEach((name) => window.removeEventListener(name, wake, options));
      delete root.dataset.resting;
    };
  }, []);
  return null;
}
