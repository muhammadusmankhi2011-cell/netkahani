"use client";

import { useSyncExternalStore } from "react";

/**
 * True while a CSS media query matches, and re-renders the moment it stops
 * or starts matching (resize, rotate, or the user changing their motion
 * setting mid-visit). motion's own useReducedMotion reads the setting once,
 * which breaks CLAUDE.md's "honor reduced motion, including live changes".
 *
 * On the server, and in the very first browser render, it returns
 * `serverValue` so the HTML matches and hydration stays clean.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** Motion is welcome: the user has not asked the system to reduce it. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
