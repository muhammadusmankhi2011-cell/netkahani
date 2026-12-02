"use client";

import { useEffect } from "react";

/** Shows the performance panel when the address has ?perf=1. Without it, nothing runs and nothing is downloaded. */
export function PerfOverlay() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("perf") !== "1") return;
    let stop: (() => void) | undefined;
    let gone = false;
    void import("@/lib/perf/overlay").then(({ startOverlay }) => {
      if (!gone) stop = startOverlay();
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  return null;
}
