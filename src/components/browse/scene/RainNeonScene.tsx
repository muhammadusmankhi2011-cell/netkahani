import { Plane, seeded, type SceneLayer } from "./scene-kit";

/**
 * Thriller and horror: a rainy street at night under neon. Tall buildings
 * with a few lit windows, neon tubes with invented signs (generic words, no
 * brands), a lamp post, a figure under an umbrella, reflections smeared on
 * the wet road, and rain in front of everything.
 */

const ROSE = "#ff6fa8";
const TEAL = "#6fe3d6";
const AMBER = "#f7c06a";

// [x, top, width] of the buildings.
const BUILDINGS: Array<[number, number, number]> = [
  [0, 120, 170], [160, 200, 150], [300, 60, 190], [480, 170, 160], [880, 90, 200], [1070, 180, 150], [1210, 40, 210], [1410, 150, 190],
];

const WINDOWS = (() => {
  const next = seeded(31);
  return BUILDINGS.flatMap(([x, top, w]) =>
    Array.from({ length: 8 }, () => [x + 12 + Math.floor(next() * ((w - 30) / 22)) * 22, top + 24 + Math.floor(next() * 12) * 26, next() < 0.25] as const),
  );
})();

const RAIN = (() => {
  const next = seeded(5);
  return Array.from({ length: 110 }, () => [next() * 1700 - 50, next() * 640 - 40, 18 + next() * 26] as const);
})();

function NeonText({ x, y, text, color, size }: { x: number; y: number; text: string; color: string; size: number }) {
  return (
    <g>
      <text x={x} y={y} fontSize={size} fontWeight="700" letterSpacing="4" fill={color} opacity="0.5" filter="url(#nk-rn-glow)" style={{ fontFamily: "var(--font-display)" }}>{text}</text>
      <text x={x} y={y} fontSize={size} fontWeight="700" letterSpacing="4" fill="none" stroke={color} strokeWidth="1.6" style={{ fontFamily: "var(--font-display)" }}>{text}</text>
    </g>
  );
}

const sky = (
  <Plane>
    <defs>
      <linearGradient id="nk-rn-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#070b18" />
        <stop offset="1" stopColor="#1a1f40" />
      </linearGradient>
    </defs>
    <rect y="-80" width="1600" height="760" fill="url(#nk-rn-sky)" />
    <ellipse cx="800" cy="380" rx="900" ry="120" fill="#3a3a6a" opacity="0.25" />
  </Plane>
);

const city = (
  <Plane>
    {/* Local filter (filters must live in the plane that uses them). */}
    <defs>
      <filter id="nk-rn-glow" x="-20%" y="-60%" width="140%" height="220%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>
    <g fill="#1a2148">
      {BUILDINGS.map(([x, top, w]) => <rect key={x} x={x} y={top} width={w} height={640 - top} />)}
    </g>
    {/* Wet rooftop edges catching the neon. */}
    <g stroke={TEAL} strokeWidth="2" opacity="0.35">
      {BUILDINGS.map(([x, top, w]) => <path key={x} d={`M${x} ${top} H${x + w}`} />)}
    </g>
    <g>
      {WINDOWS.map(([x, y, lit], i) => <rect key={i} x={x} y={y} width="12" height="14" fill={lit ? (i % 2 ? TEAL : AMBER) : "#1a2040"} opacity={lit ? 0.6 : 1} />)}
    </g>
    {/* Neon: a vertical sign, a framed tube and two invented words. */}
    <rect x="1236" y="120" width="44" height="200" rx="6" fill="none" stroke={ROSE} strokeWidth="2.5" />
    <rect x="1236" y="120" width="44" height="200" rx="6" fill={ROSE} opacity="0.08" />
    <path d="M1248 150 H1268 M1248 190 H1268 M1248 230 H1268 M1248 270 H1268" stroke={ROSE} strokeWidth="3" strokeLinecap="round" />
    <NeonText x={900} y={200} text="HOTEL" color={TEAL} size={44} />
    <NeonText x={330} y={150} text="OPEN" color={AMBER} size={36} />
    <path d="M470 250 l30 -24 l30 24 l30 -24 l30 24" fill="none" stroke={ROSE} strokeWidth="2.5" />
  </Plane>
);

const street = (
  <Plane>
    <rect y="480" width="1600" height="160" fill="#0a0d1e" />
    {/* Neon smeared into the wet road as vertical streaks. */}
    {[[940, TEAL, 140], [1250, ROSE, 40], [360, AMBER, 110], [520, ROSE, 120]].map(([x, color, w]) => (
      <rect key={String(x)} x={Number(x)} y="482" width={Number(w)} height="120" fill={String(color)} opacity="0.12" />
    ))}
    {/* Lamp post with its cone of light. */}
    <polygon points="700,250 640,480 780,480" fill={AMBER} opacity="0.12" />
    <path d="M708 480 V240 Q708 226 694 226 H680" fill="none" stroke="#05070f" strokeWidth="6" />
    <rect x="668" y="222" width="20" height="10" rx="3" fill={AMBER} />
    {/* A figure under an umbrella, walking away. */}
    <g fill="#05070f">
      <path d="M1100 420 Q1140 380 1180 420 Z" />
      <path d="M1140 420 V430" stroke="#05070f" strokeWidth="3" />
      <circle cx="1140" cy="438" r="9" />
      <path d="M1128 448 H1152 L1156 500 H1124 Z" />
      <path d="M1130 500 V528 M1150 500 V528" stroke="#05070f" strokeWidth="6" />
    </g>
  </Plane>
);

const rain = (
  <Plane>
    <g stroke="#cfd8ff" strokeWidth="1.2" strokeLinecap="round" opacity="0.35">
      {RAIN.map(([x, y, l], i) => <path key={i} d={`M${x.toFixed(0)} ${y.toFixed(0)} l${(-l * 0.3).toFixed(1)} ${l.toFixed(1)}`} />)}
    </g>
  </Plane>
);

export const RAIN_NEON: SceneLayer[] = [
  { depth: 22, art: sky },
  { depth: 12, art: city, move: { scale: [1.08, 1] } },
  { depth: 5, art: street },
  // Rain sweeps down past the camera faster than the page.
  { depth: -14, art: rain, move: { y: [-8, 8] } },
];
