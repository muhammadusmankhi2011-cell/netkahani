import type { ReactNode } from "react";

/**
 * A still dusk sky for pages below the landing hero (the title detail
 * view first): rose-to-violet sky, a low sun, a far hall and minarets on
 * the horizon, mist, film grain, and a fade to midnight at the bottom so
 * content below sits on the normal page background.
 *
 * Place it as the first child of a `relative isolate` wrapper; it fills
 * the wrapper behind everything (-z-10). It never moves, so it needs no
 * reduced-motion handling and costs nothing on scroll.
 *
 * `image` (optional): a backdrop image, e.g. a `next/image` with `fill`
 * and the TMDB backdrop. It is laid over the sky and washed with the dusk
 * colours so any still matches the theme. Mark it `alt=""` (decorative).
 */
export function DuskBackdrop({ image, className = "" }: { image?: ReactNode; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" focusable="false" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="nk-db-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#171338" />
            <stop offset="0.35" stopColor="#4a2468" />
            <stop offset="0.62" stopColor="#b43f6d" />
            <stop offset="0.8" stopColor="#ee7f6b" />
            <stop offset="0.92" stopColor="#f7bf7a" />
          </linearGradient>
          <radialGradient id="nk-db-sun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffe6a8" stopOpacity="0.9" />
            <stop offset="0.4" stopColor="#ffb877" stopOpacity="0.4" />
            <stop offset="1" stopColor="#ff8a6b" stopOpacity="0" />
          </radialGradient>
          <filter id="nk-db-blur" x="-10%" y="-50%" width="120%" height="200%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        <rect width="1600" height="900" fill="url(#nk-db-sky)" />
        <circle cx="1180" cy="600" r="300" fill="url(#nk-db-sun)" />
        <path d="M0 720 L220 650 L460 700 L720 630 L980 700 L1240 640 L1600 690 V900 H0 Z" fill="#53287a" opacity="0.7" filter="url(#nk-db-blur)" />
        {/* Far hall on the horizon: dome, two minarets, a lit door. */}
        <g fill="#2a1238">
          <rect x="700" y="720" width="200" height="60" />
          <path d="M742 720 C742 672 778 650 800 650 C822 650 858 672 858 720 Z" />
          <rect x="660" y="640" width="12" height="140" />
          <rect x="928" y="640" width="12" height="140" />
          <ellipse cx="666" cy="636" rx="9" ry="8" />
          <ellipse cx="934" cy="636" rx="9" ry="8" />
          <rect x="0" y="770" width="1600" height="130" />
        </g>
        <path d="M790 780 V752 Q790 740 800 734 Q810 740 810 752 V780 Z" fill="#ffd28a" opacity="0.9" />
        <rect x="-40" y="740" width="1680" height="60" fill="#c27ba6" opacity="0.22" filter="url(#nk-db-blur)" />
      </svg>
      {image ? (
        <div className="absolute inset-0">
          {image}
          {/* Dusk wash: ties any still to the palette and keeps text readable. */}
          <div className="absolute inset-0 bg-linear-to-b from-dusk-top/70 via-dusk-mid/45 to-dusk-rose/30" />
        </div>
      ) : null}
      <div className="nk-grain absolute inset-0" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-b from-transparent via-midnight/90 via-45% to-midnight" />
    </div>
  );
}
