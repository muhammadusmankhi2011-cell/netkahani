/**
 * A toran: the marigold garland hung across a doorway. It hangs where the
 * dusk hero hands over to the night browse area, so scrolling down reads as
 * stepping through a doorway into the evening. Decorative only.
 *
 * Drawn as a repeating SVG pattern (one 200-unit swag) so the beads stay
 * round at any screen width instead of stretching.
 */

// Flowers along the swag curve M0 8 Q100 58 200 8 (a quadratic Bézier),
// largest where the garland hangs lowest, like real strung marigolds.
const BEADS = Array.from({ length: 11 }, (_, i) => {
  const t = (i + 1) / 12;
  const x = 200 * t;
  const y = (1 - t) * (1 - t) * 8 + 2 * (1 - t) * t * 58 + t * t * 8;
  const r = 4.2 + 2.6 * Math.sin(Math.PI * t);
  return { x, y, r, colour: i % 2 === 0 ? "#ffb02e" : "#ff8a2e" };
});

export function Toran({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" className={`block h-[72px] w-full ${className}`}>
      <defs>
        <pattern id="nk-toran" width="200" height="72" patternUnits="userSpaceOnUse">
          {/* The cord the swags hang from. */}
          <line x1="0" y1="8" x2="200" y2="8" stroke="#b43f6d" strokeOpacity="0.6" strokeWidth="1.5" />
          <path d="M0 8 Q100 58 200 8" fill="none" stroke="#7a1630" strokeWidth="1.5" />
          {BEADS.map(({ x, y, r, colour }) => (
            <g key={x}>
              {/* Ruffled edge (a dashed outline), petals, then a darker heart. */}
              <circle cx={x} cy={y} r={r} fill={colour} stroke="#ff6a2e" strokeWidth="1.6" strokeDasharray="1.6 1.4" />
              <circle cx={x} cy={y} r={r * 0.42} fill="#c2410c" opacity="0.75" />
              <circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.22} fill="#fff3d6" opacity="0.5" />
            </g>
          ))}
          {/* Where two swags meet: a mango-leaf drop and a small tassel. */}
          <path d="M200 8 C206 20 206 32 200 42 C194 32 194 20 200 8 Z" fill="#7a1630" stroke="#ff9d3a" strokeOpacity="0.45" />
          <path d="M0 8 C6 20 6 32 0 42 C-6 32 -6 20 0 8 Z" fill="#7a1630" stroke="#ff9d3a" strokeOpacity="0.45" />
          <circle cx="200" cy="48" r="3" fill="#ff9d3a" opacity="0.8" />
          <circle cx="0" cy="48" r="3" fill="#ff9d3a" opacity="0.8" />
        </pattern>
      </defs>
      <rect width="100%" height="72" fill="url(#nk-toran)" />
    </svg>
  );
}
