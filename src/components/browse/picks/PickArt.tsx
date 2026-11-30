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
 * poster): a small cinema screen between draped curtains, showing an
 * evening sky, a low sun and hills. One palette per card so the cards read
 * as a set, not as copies; the curtains take each card's middle colour.
 * useId keeps each card's gradient ids unique on the page.
 */
// Eight scallops along the valance's lower edge, right to left.
const SCALLOPS = Array.from({ length: 8 }, (_, i) => {
  const x = 200 - i * 25;
  return `Q${x - 12.5} 58 ${x - 25} 44`;
}).join(" ");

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
      {/* The dark hall around the screen (evenodd cuts the screen out). */}
      <path fillRule="evenodd" fill={top} opacity="0.92" d="M0 0 H200 V300 H0 Z M34 252 V82 Q34 76 40 76 H160 Q166 76 166 82 V252 Z" />
      <path d="M34 252 V82 Q34 76 40 76 H160 Q166 76 166 82 V252 Z" fill="none" stroke="#f2a08a" strokeOpacity="0.35" strokeWidth="1" />
      {/* Stage floor under the screen, with a lit edge. */}
      <rect y="262" width="200" height="38" fill={top} />
      <path d="M0 262 H200" stroke="#f2a08a" strokeOpacity="0.4" strokeWidth="1.2" />
      {/* Curtains, gathered at a tie-back; the right one is the left mirrored. */}
      {[undefined, "translate(200 0) scale(-1 1)"].map((transform) => (
        <g key={transform ?? "left"} transform={transform}>
          <path d="M0 40 H50 Q42 120 54 176 Q30 200 40 300 H0 Z" fill={mid} />
          <path d="M14 44 Q12 150 18 300 M30 44 Q26 140 30 186" fill="none" stroke={top} strokeOpacity="0.5" strokeWidth="1.5" />
          <path d="M44 172 Q50 178 58 176" fill="none" stroke="#f2a08a" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
      {/* Scalloped valance across the top, with a warm fringe. */}
      <path d={`M0 0 H200 V44 ${SCALLOPS} Z`} fill={mid} />
      <path d={`M200 44 ${SCALLOPS}`} fill="none" stroke="#f2a08a" strokeOpacity="0.5" strokeWidth="1.2" />
    </svg>
  );
}
