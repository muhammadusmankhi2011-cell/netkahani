"use client";

import { useMediaQuery } from "@/components/hooks/useMediaQuery";
import { Button } from "@/components/ui/button";
import { useAutopilot } from "./Autopilot";

/**
 * The hero's two ways to the end: let the page drive ("Take the tour"), or jump there. Visitors who
 * asked for less motion are offered only the jump, as the button.
 */
export function TourButtons() {
  const { start, skip } = useAutopilot();
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  if (still) {
    return (
      <Button variant="outline" size="sm" onClick={skip}>
        Skip to the end
      </Button>
    );
  }
  return (
    <>
      <Button variant="outline" size="sm" onClick={start}>
        Take the tour
      </Button>
      <button type="button" onClick={skip} className="inline-flex min-h-11 cursor-pointer items-center px-1 text-sm font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
        Skip to the end
      </button>
    </>
  );
}
