"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * The navbar's outer <header>. Its only job on the client is to notice when
 * the page has scrolled, so the bar can fade from see-through (over the hero
 * art) to solid midnight (over the rows). Everything inside stays server-rendered.
 */
export function NavbarShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
    };
    // rAF batches scroll events into at most one update per frame.
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      className="group/nav fixed inset-x-0 top-0 z-40"
    >
      {/* Two stacked backgrounds that cross-fade (opacity only):
          a soft top shade over the art, and the solid bar once scrolled. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-midnight/70 to-transparent transition-opacity duration-300 ease-(--ease-out-soft) group-data-[scrolled=true]/nav:opacity-0"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-midnight/90 opacity-0 backdrop-blur-md transition-opacity duration-300 ease-(--ease-out-soft) group-data-[scrolled=true]/nav:opacity-100"
      >
        {/* A hairline that fades out at both ends (off-white, not gold: gold is
            kept for focus, key borders and the primary button). */}
        <span className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-ink/15 to-transparent" />
      </div>
      {children}
    </header>
  );
}
