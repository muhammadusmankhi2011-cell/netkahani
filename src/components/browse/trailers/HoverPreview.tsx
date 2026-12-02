"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A muted preview that plays inside a tile while the pointer rests on it.
 * Wraps the tile (which stays the real, clickable play button underneath).
 *
 * Rules, so it is polite: only with a real hover pointer (never touch), not
 * when the visitor asked for less motion or Save-Data, only after the pointer
 * has stayed for 700 ms (sweeping past loads nothing), and only one preview
 * at a time on the page. The player is YouTube's privacy-friendly embed; it
 * cannot take clicks (pointer-events: none), so a click reaches the tile.
 */
let current: (() => void) | null = null;

export function HoverPreview({ videoKey, title, children }: { videoKey: string | null; title: string; children: ReactNode }) {
  const [on, setOn] = useState(false);
  const timer = useRef(0);
  const stop = () => {
    window.clearTimeout(timer.current);
    setOn(false);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const enter = () => {
    if (!videoKey) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches || connection?.saveData) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      current?.();
      current = stop;
      setOn(true);
    }, 700);
  };
  const leave = () => {
    if (current === stop) current = null;
    stop();
  };

  return (
    <div className="relative" onPointerEnter={enter} onPointerLeave={leave}>
      {children}
      {on && videoKey && (
        <iframe
          aria-hidden="true"
          tabIndex={-1}
          title={`Preview of the ${title} trailer`}
          src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1&mute=1&controls=0&playsinline=1&loop=1&playlist=${videoKey}&modestbranding=1&rel=0&disablekb=1`}
          allow="autoplay; encrypted-media"
          className="pointer-events-none absolute inset-0 size-full rounded-2xl animate-in fade-in duration-300"
        />
      )}
    </div>
  );
}
