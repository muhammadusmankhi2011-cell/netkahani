import { useId } from "react";

// [sky top, sky middle, horizon glow] per card: rose dusk, blue night,
// saffron evening, violet dusk, chai amber.
const PALETTES: Array<[string, string, string]> = [
  ["#2a1240", "#7a1630", "#ee7f6b"],
  ["#0b1020", "#1d2a5c", "#6f8fc9"],
  ["#3b1a08", "#a0461a", "#f7bf7a"],
  ["#1a1030", "#4a2468", "#d46a8c"],
  ["#1a0f0a", "#5a2a1a", "#e6b450"],
];

/**
 * Illustrated stand-in poster for a pick (Milestone 2 swaps in the TMDB
 * poster): a cusped arch window opening onto an evening sky, a low sun and
 * hills. One palette per card so the five read as a set, not as copies.
 * useId keeps each card's gradient ids unique on the page.
 */
export function PickArt({ variant }: { variant: number }) {
  const id = useId();
  const [top, mid, glow] = PALETTES[variant % PALETTES.length];
  const stars: Array<[number, number]> = [[70, 108], [128, 96], [100, 126], [84, 150], [140, 140], [62, 170]];

  return (
    <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="0.85" stopColor={glow} />
        </linearGradient>
        <radialGradient id={`${id}-sun`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff1c9" stopOpacity="0.95" />
          <stop offset="0.4" stopColor={glow} stopOpacity="0.55" />
          <stop offset="1" stopColor={glow} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="300" fill={`url(#${id}-sky)`} />
      <circle cx="100" cy="212" r="70" fill={`url(#${id}-sun)`} />
      <circle cx="100" cy="212" r="17" fill="#fff1c9" opacity="0.9" />
      <g fill="#fff3d6" opacity="0.7">
        {stars.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1" />)}
      </g>
      {/* Hills inside the window, two depths. */}
      <path d="M30 236 Q70 206 104 226 T176 214 V300 H30 Z" fill={top} opacity="0.75" />
      <path d="M30 252 Q86 232 128 248 T176 244 V300 H30 Z" fill={top} />
      {/* The wall around the arch window (evenodd cuts the opening out). */}
      <path
        fillRule="evenodd"
        fill={top}
        opacity="0.92"
        d="M0 0 H200 V300 H0 Z M38 262 V138 Q38 92 72 80 Q86 58 100 50 Q114 58 128 80 Q162 92 162 138 V262 Z"
      />
      <path
        d="M38 262 V138 Q38 92 72 80 Q86 58 100 50 Q114 58 128 80 Q162 92 162 138 V262"
        fill="none" stroke="#e6b450" strokeOpacity="0.45" strokeWidth="1.2"
      />
    </svg>
  );
}
