"use client";

import { useEffect, useRef } from "react";
import { PauseIcon, PlayIcon, SquareIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TourControls } from "./runTour";

/** The small bar shown while the tour drives: pause or resume, 1x or 2x, and Stop. */
export function AutopilotBar({ controls, onChange, onStop }: { controls: TourControls; onChange: (next: TourControls) => void; onStop: () => void }) {
  const pause = useRef<HTMLButtonElement>(null);
  // Starting the tour from the keyboard lands you on Pause, which is what you may want next.
  useEffect(() => pause.current?.focus({ preventScroll: true }), []);
  return (
    <div data-autopilot-bar role="group" aria-label="Tour controls" className="fixed inset-x-0 bottom-4 z-[60] flex justify-center px-3">
      <div className="flex animate-rise items-center gap-2 rounded-md border border-ink/25 bg-midnight/95 p-2 shadow-[0_14px_30px_-10px_rgb(0_0_0/0.9)]">
        <Button ref={pause} size="sm" onClick={() => onChange({ ...controls, paused: !controls.paused })} className="min-w-28">
          {controls.paused ? <PlayIcon aria-hidden="true" className="fill-current" /> : <PauseIcon aria-hidden="true" className="fill-current" />}
          {controls.paused ? "Resume" : "Pause"}
        </Button>
        <Button size="sm" variant="secondary" aria-pressed={controls.speed === 2} aria-label={`Double speed, now ${controls.speed}x`} onClick={() => onChange({ ...controls, speed: controls.speed === 1 ? 2 : 1 })} className="min-w-16 tabular-nums">
          {controls.speed}x
        </Button>
        <Button size="sm" variant="secondary" onClick={onStop}>
          <SquareIcon aria-hidden="true" className="fill-current" />
          Stop
        </Button>
      </div>
    </div>
  );
}
