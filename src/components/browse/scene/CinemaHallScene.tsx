import { Plane, seeded, type SceneLayer } from "./scene-kit";

/**
 * Classics: inside an old single-screen cinema. A glowing screen (an
 * abstract painted landscape, no real film) between maroon curtains, the
 * projector beam from the booth with dust in it, and rows of seats with a
 * few heads turned to the screen. The hero shows the cinema from outside;
 * this is the same world from inside.
 */

const DUST = (() => {
  const next = seeded(7);
  return Array.from({ length: 26 }, () => [900 + next() * 560, 60 + next() * 240, 0.8 + next() * 1.4] as const);
})();

// Scalloped valance across the top of the stage.
const VALANCE = `M380 30 ${Array.from({ length: 17 }, (_, i) => `Q${380 + i * 60 + 30} 74 ${380 + (i + 1) * 60} 50`).join(" ")} V0 H380 Z`;

const screen = (
  <Plane>
    <defs>
      <linearGradient id="nk-ch-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#120b22" />
        <stop offset="1" stopColor="#1f1232" />
      </linearGradient>
      <linearGradient id="nk-ch-screen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6dcb4" />
        <stop offset="0.6" stopColor="#e2a37e" />
        <stop offset="1" stopColor="#a55d6a" />
      </linearGradient>
      <linearGradient id="nk-ch-beam" x1="1" y1="0" x2="0" y2="0.6">
        <stop offset="0" stopColor="#fff1c9" stopOpacity="0.32" />
        <stop offset="1" stopColor="#fff1c9" stopOpacity="0.04" />
      </linearGradient>
    </defs>
    <rect y="-80" width="1600" height="760" fill="url(#nk-ch-wall)" />
    {/* The screen's glow on the walls, then the screen and its picture. */}
    <ellipse cx="880" cy="200" rx="620" ry="240" fill="#e2a37e" opacity="0.1" />
    <rect x="500" y="60" width="760" height="300" rx="6" fill="url(#nk-ch-screen)" />
    <circle cx="1040" cy="250" r="46" fill="#fff4dc" opacity="0.85" />
    <path d="M500 300 Q640 250 780 286 T1060 270 T1260 292 V360 H500 Z" fill="#7a3a5a" opacity="0.55" />
    <path d="M500 330 Q700 300 900 324 T1260 318 V360 H500 Z" fill="#4a2448" opacity="0.7" />
    {/* Curtains, drawn back, and the valance. */}
    <g fill="#7a1630">
      <path d="M380 0 H520 Q490 160 520 330 Q470 420 500 600 H380 Z" />
      <path d="M1380 0 H1240 Q1270 160 1240 330 Q1290 420 1260 600 H1380 Z" />
    </g>
    <g fill="none" stroke="#4a0d1f" strokeWidth="3" opacity="0.7">
      <path d="M410 0 Q400 300 420 600 M450 0 Q440 300 462 600 M1350 0 Q1360 300 1340 600 M1310 0 Q1320 300 1298 600" />
    </g>
    <path d={VALANCE} fill="#951c3c" />
    <path d={VALANCE.replace(/V0 H380 Z$/, "")} fill="none" stroke="#e6b450" strokeOpacity="0.5" strokeWidth="1.5" />
  </Plane>
);

const beam = (
  <Plane>
    <polygon points="1560,40 1580,70 1260,360 500,360 500,60" fill="url(#nk-ch-beam)" opacity="0.5" />
    <g fill="#fff1c9" opacity="0.6">
      {DUST.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
    </g>
    {/* The projection booth's little window. */}
    <rect x="1540" y="30" width="44" height="30" rx="3" fill="#fff1c9" opacity="0.8" />
  </Plane>
);

/** A row of seat backs, with some heads, as one path per row. */
function SeatRow({ y, size, gap, heads, tone }: { y: number; size: number; gap: number; heads: number[]; tone: string }) {
  const count = Math.ceil(1600 / gap) + 1;
  const seats = Array.from({ length: count }, (_, i) => {
    const x = i * gap - gap / 3;
    return `M${x} ${y + size} V${y + size * 0.3} Q${x} ${y} ${x + size * 0.4} ${y} H${x + size * 0.8} Q${x + size * 1.2} ${y} ${x + size * 1.2} ${y + size * 0.3} V${y + size} Z`;
  });
  return (
    <g>
      <g fill="#0b0716">
        {heads.map((i) => <circle key={i} cx={i * gap - gap / 3 + size * 0.6} cy={y - size * 0.32} r={size * 0.36} />)}
      </g>
      <path d={seats.join(" ")} fill={tone} />
      <rect y={y + size} width="1600" height="300" fill={tone} />
    </g>
  );
}

const seatsBack = (
  <Plane>
    <SeatRow y={430} size={44} gap={58} heads={[9, 10, 14, 19, 20, 23]} tone="#1a0f24" />
  </Plane>
);

const seatsFront = (
  <Plane>
    <SeatRow y={520} size={78} gap={104} heads={[10, 13]} tone="#0f0918" />
  </Plane>
);

export const CINEMA_HALL: SceneLayer[] = [
  { depth: 22, art: screen, move: { scale: [1.1, 1] } },
  // The projector warms up: the beam brightens as the scene comes in.
  { depth: 14, art: beam, move: { opacity: [0.25, 1] } },
  { depth: 6, art: seatsBack },
  { depth: -8, art: seatsFront },
];
