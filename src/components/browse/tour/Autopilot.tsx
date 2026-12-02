"use client";

import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { arriveAtHub, jumpToHub } from "./arrive";
import { AutopilotBar } from "./AutopilotBar";
import { runTour, type TourControls } from "./runTour";

type Autopilot = { running: boolean; start: () => void; skip: () => void };
const AutopilotContext = createContext<Autopilot | null>(null);

export function useAutopilot(): Autopilot {
  const value = use(AutopilotContext);
  if (!value) throw new Error("Tour buttons must sit inside <AutopilotProvider>.");
  return value;
}

/**
 * Holds the home page's self-driving tour: whether it is running, paused or at double speed, and the
 * control bar. React only re-renders when one of those changes, never while the page is moving.
 */
export function AutopilotProvider({ children }: { children: ReactNode }) {
  const [running, setRunning] = useState(false);
  const [controls, setControls] = useState<TourControls>({ paused: false, speed: 1 });
  const [said, setSaid] = useState("");
  const live = useRef(controls);
  const halt = useRef<(() => void) | null>(null);

  const change = useCallback((next: TourControls) => {
    live.current = next;
    setControls(next);
  }, []);

  const finish = useCallback((message: string) => {
    halt.current?.();
    halt.current = null;
    setRunning(false);
    setSaid(message);
  }, []);

  const start = useCallback(() => {
    halt.current?.();
    delete document.getElementById("intermission")?.dataset.arrived;
    change({ paused: false, speed: 1 });
    setRunning(true);
    setSaid("The tour has started. Scroll, click or press any key to take over.");
    // The smoothness watcher (QualitySampler) listens for this: the tour counts as scrolling.
    window.dispatchEvent(new Event("nk:tour"));
    halt.current = runTour(
      () => live.current,
      (reason) => {
        halt.current = null;
        setRunning(false);
        if (reason === "arrived") {
          setSaid("The tour has finished. Choose what to watch.");
          arriveAtHub();
        } else setSaid("Tour stopped. You have the controls.");
      },
    );
  }, [change]);

  const skip = useCallback(() => {
    finish("At the intermission. Choose what to watch.");
    void jumpToHub();
  }, [finish]);

  // Leaving the page ends the tour; a hidden tab pauses it.
  useEffect(() => {
    const hidden = () => {
      if (document.hidden && halt.current) change({ ...live.current, paused: true });
    };
    document.addEventListener("visibilitychange", hidden);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      halt.current?.();
    };
  }, [change]);

  return (
    <AutopilotContext value={{ running, start, skip }}>
      {children}
      {running && (
        <AutopilotBar
          controls={controls}
          onChange={change}
          onStop={() => {
            finish("Tour stopped. You have the controls.");
            // The button that was focused is going away; keep keyboard users in the page, where they are.
            const main = document.getElementById("main");
            main?.setAttribute("tabindex", "-1");
            main?.focus({ preventScroll: true });
          }}
        />
      )}
      <p aria-live="polite" role="status" className="sr-only">{said}</p>
    </AutopilotContext>
  );
}
