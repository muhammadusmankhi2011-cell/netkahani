import { Plane, type SceneLayer } from "./scene-kit";

/**
 * Family and animation: a golden afternoon over flat city rooftops, the sky
 * full of paper kites (a rooftop tradition, nothing religious), water tanks
 * and washing lines, and a near parapet with a kite-string spool.
 */

// [x, y, size, tilt, left colour, right colour, string end x]
const KITES: Array<[number, number, number, number, string, string, number]> = [
  [980, 90, 1.2, -12, "#7a1630", "#e6b450", 820],
  [1180, 150, 0.9, 10, "#2f6f6a", "#f3d58a", 1100],
  [1380, 70, 1.1, -6, "#c2456a", "#f7bf7a", 1300],
  [820, 200, 0.7, 14, "#4a2468", "#e0884a", 700],
  [1520, 210, 0.8, 8, "#e0884a", "#7a1630", 1460],
  [620, 110, 0.6, -10, "#3f8f8a", "#c2456a", 560],
];

const sky = (
  <Plane>
    <defs>
      <linearGradient id="nk-rk-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3b4f8a" />
        <stop offset="0.55" stopColor="#c98aa0" />
        <stop offset="1" stopColor="#f7c98a" />
      </linearGradient>
    </defs>
    <rect y="-80" width="1600" height="760" fill="url(#nk-rk-sky)" />
    <g fill="#fff1e0" opacity="0.35">
      <ellipse cx="300" cy="120" rx="220" ry="26" />
      <ellipse cx="1100" cy="260" rx="300" ry="22" />
      <ellipse cx="1500" cy="140" rx="160" ry="18" />
    </g>
    <circle cx="1320" cy="430" r="80" fill="#ffe8b8" opacity="0.8" />
  </Plane>
);

const kites = (
  <Plane>
    {KITES.map(([x, y, s, r, a, b, end]) => (
      <g key={x}>
        <path d={`M${x} ${y + 22 * s} Q${(x + end) / 2} ${y + 200} ${end} 460`} fill="none" stroke="#2a1830" strokeWidth="1" opacity="0.35" />
        <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          <path d="M0 -20 L-15 0 L0 24 Z" fill={a} />
          <path d="M0 -20 L15 0 L0 24 Z" fill={b} />
          <path d="M0 -20 V24 M-15 0 Q0 -7 15 0" fill="none" stroke="#2a1830" strokeWidth="1" opacity="0.5" />
          <path d="M0 24 Q7 36 0 46 Q-7 56 2 66" fill="none" stroke={a} strokeWidth="1.6" />
        </g>
      </g>
    ))}
  </Plane>
);

const rooftops = (
  <Plane>
    <g fill="#6a4060" opacity="0.9">
      {[[0, 420, 160], [150, 390, 120], [260, 440, 180], [430, 400, 140], [560, 430, 200], [750, 380, 130], [870, 420, 170], [1030, 400, 150], [1170, 440, 190], [1350, 396, 130], [1470, 428, 140]].map(([x, y, w]) => (
        <rect key={x} x={x} y={y} width={w} height={640 - y} />
      ))}
    </g>
    {/* Water tanks and a washing line. */}
    <g fill="#4a2a48">
      {[[180, 372], [600, 412], [900, 402], [1380, 378]].map(([x, y]) => (
        <g key={x}>
          <rect x={x} y={y} width="30" height="20" />
          <ellipse cx={x + 15} cy={y} rx="15" ry="4" />
        </g>
      ))}
    </g>
    <path d="M1030 392 Q1100 404 1170 396" fill="none" stroke="#4a2a48" strokeWidth="1.5" />
    <g opacity="0.85">
      <rect x="1050" y="396" width="14" height="18" fill="#2f6f6a" />
      <rect x="1080" y="399" width="18" height="14" fill="#e6b450" />
      <rect x="1112" y="398" width="12" height="20" fill="#c2456a" />
    </g>
  </Plane>
);

const parapet = (
  <Plane>
    <rect y="520" width="1600" height="120" fill="#2a1830" />
    <rect y="514" width="1600" height="10" rx="2" fill="#3a2244" />
    <g fill="#1d1024">
      {Array.from({ length: 20 }, (_, i) => <rect key={i} x={i * 84 + 20} y="540" width="44" height="40" rx="6" />)}
    </g>
    {/* A charkhi: the wooden spool kite string is wound on. */}
    <g transform="translate(1180 470)">
      <rect x="-26" y="10" width="52" height="34" rx="6" fill="#8a5a2a" />
      <rect x="-30" y="4" width="60" height="8" rx="3" fill="#5a3a1a" />
      <rect x="-30" y="42" width="60" height="8" rx="3" fill="#5a3a1a" />
      <path d="M-20 20 H20 M-20 28 H20 M-20 36 H20" stroke="#f3d58a" strokeWidth="2" opacity="0.7" />
      <path d="M0 4 Q-40 -120 -200 -320" fill="none" stroke="#f3d58a" strokeWidth="1" opacity="0.5" />
    </g>
  </Plane>
);

export const ROOFTOP_KITES: SceneLayer[] = [
  { depth: 26, art: sky },
  // The kites climb as you scroll.
  { depth: 34, art: kites, move: { y: [22, -16] } },
  { depth: 12, art: rooftops },
  { depth: -8, art: parapet },
];
