import type { ReactNode } from "react";

/**
 * A still dusk sky for pages below the landing hero (the title detail
 * view first): rose-to-violet sky, a low sun, a far cinema and rooftops on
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
        {/* Far cinema and flat rooftops on the horizon (the hero's town,
            seen from further away): a lit marquee, a lit door, water tanks. */}
        <g fill="#2a1238">
          <rect x="690" y="700" width="220" height="80" />
          <rect x="756" y="676" width="88" height="26" />
          <rect x="600" y="726" width="96" height="54" />
          <rect x="540" y="744" width="64" height="36" />
          <rect x="904" y="716" width="92" height="64" />
          <rect x="990" y="738" width="70" height="42" />
          <rect x="620" y="714" width="18" height="12" />
          <rect x="950" y="704" width="18" height="12" />
          <rect x="0" y="770" width="1600" height="130" />
        </g>
        <rect x="712" y="728" width="176" height="12" rx="2" fill="#ffd28a" opacity="0.85" />
        <rect x="786" y="752" width="28" height="28" fill="#ffd28a" opacity="0.9" />
        <g fill="#ffcf84" opacity="0.8">
          <rect x="620" y="740" width="8" height="10" /><rect x="664" y="740" width="8" height="10" />
          <rect x="930" y="730" width="8" height="10" /><rect x="966" y="730" width="8" height="10" />
        </g>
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
