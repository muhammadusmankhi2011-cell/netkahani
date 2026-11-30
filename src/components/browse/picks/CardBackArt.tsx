import { useId } from "react";

/**
 * Ornate art behind the details side of a pick card. Truck-art inspired:
 * a lattice of eight-point stars (the pattern painted on Pakistani truck
 * panels), strongest at the edges and fading out behind the text, a deep
 * maroon-to-midnight gradient, and a scalloped arch band at top and bottom.
 *
 * The middle stays dark on purpose: the title, facts and story sit there,
 * and body text needs 4.5:1. The lattice is copper-rose, not gold, so gold
 * stays reserved for the frame and the primary button.
 * useId keeps each card's gradient, pattern and mask ids unique.
 */
export function CardBackArt() {
  const id = useId();
  const arches = Array.from({ length: 8 }, (_, i) => i * 25);

  return (
    <svg viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true" focusable="false" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#3d1026" />
          <stop offset="0.45" stopColor="#1c1030" />
          <stop offset="1" stopColor="#0d1226" />
        </linearGradient>
        <pattern id={`${id}-star`} width="20" height="20" patternUnits="userSpaceOnUse">
          {/* Eight-point star: two squares, one turned 45 degrees. */}
          <path d="M10 3 L12 8 L17 10 L12 12 L10 17 L8 12 L3 10 L8 8 Z" fill="none" stroke="#c0607a" strokeWidth="0.7" />
          <circle cx="10" cy="10" r="1.1" fill="#d98a7a" />
          <circle cx="0" cy="0" r="0.9" fill="#c0607a" />
          <circle cx="20" cy="0" r="0.9" fill="#c0607a" />
          <circle cx="0" cy="20" r="0.9" fill="#c0607a" />
          <circle cx="20" cy="20" r="0.9" fill="#c0607a" />
        </pattern>
        {/* White = lattice shows; the black oval hides it behind the text. */}
        <radialGradient id={`${id}-fade`} cx="0.5" cy="0.5" r="0.62">
          <stop offset="0.45" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </radialGradient>
        <mask id={`${id}-mask`}>
          <rect width="200" height="300" fill={`url(#${id}-fade)`} />
        </mask>
        <radialGradient id={`${id}-warm`} cx="0.5" cy="0" r="0.8">
          <stop offset="0" stopColor="#b43f6d" stopOpacity="0.35" />
          <stop offset="1" stopColor="#b43f6d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="300" fill={`url(#${id}-bg)`} />
      <rect width="200" height="300" fill={`url(#${id}-warm)`} />
      <rect width="200" height="300" fill={`url(#${id}-star)`} mask={`url(#${id}-mask)`} opacity="0.55" />
      {/* Scalloped arch bands, like the painted valance on a truck's cab. */}
      <g fill="#5a1a36" stroke="#c0607a" strokeWidth="0.6" strokeOpacity="0.6">
        <path d={`M0 12 ${arches.map((x) => `Q${x + 12.5} 30 ${x + 25} 12`).join(" ")} H200 V0 H0 Z`} />
        <path d={`M0 288 ${arches.map((x) => `Q${x + 12.5} 270 ${x + 25} 288`).join(" ")} H200 V300 H0 Z`} />
      </g>
    </svg>
  );
}
