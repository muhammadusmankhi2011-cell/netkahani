import { TruckLayer } from "../hero/StreetLayers";
import { HeroGlowDefs, Plane, stars, type SceneLayer } from "./scene-kit";

/**
 * Action: a painted truck on the highway at dusk. The truck is the hero's
 * own truck-art truck (original design), bigger and on the move: dust
 * behind it, telegraph poles and kilometre stones along the road.
 */

const STARS = stars(11, 14, [0, 20, 1600, 160]);
const POLES = [260, 640, 1020, 1400];

const sky = (
  <Plane>
    <defs>
      <linearGradient id="nk-th-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1c1440" />
        <stop offset="0.45" stopColor="#5a2140" />
        <stop offset="0.78" stopColor="#c2563a" />
        <stop offset="1" stopColor="#f0a050" />
      </linearGradient>
      <radialGradient id="nk-th-sun" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffe2a8" stopOpacity="0.95" />
        <stop offset="0.4" stopColor="#ffb070" stopOpacity="0.4" />
        <stop offset="1" stopColor="#ff8a5a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect y="-80" width="1600" height="760" fill="url(#nk-th-sky)" />
    <g fill="#fff3d6" opacity="0.7">
      {STARS.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
    </g>
    <circle cx="1220" cy="430" r="220" fill="url(#nk-th-sun)" />
    <circle cx="1220" cy="430" r="62" fill="#ffe3ac" opacity="0.92" />
  </Plane>
);

const hills = (
  <Plane>
    <path d="M0 430 L180 392 L380 420 L640 366 L900 414 L1160 378 L1420 418 L1600 396 V640 H0 Z" fill="#4a1e3c" />
    <path d="M640 366 L900 414 L760 418 Z M1160 378 L1420 418 L1270 420 Z" fill="#c2563a" opacity="0.35" />
    <path d="M0 470 Q380 436 800 462 T1600 452 V640 H0 Z" fill="#2c1230" />
  </Plane>
);

const road = (
  <Plane>
    <HeroGlowDefs />
    {/* Highway: a dark band with a dashed centre line and a lit edge. */}
    <rect x="0" y="498" width="1600" height="150" fill="#170c1e" />
    <rect x="0" y="498" width="1600" height="3" fill="#ffb877" opacity="0.35" />
    <g fill="#f3d58a" opacity="0.55">
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 104} y="548" width="56" height="4" rx="2" />)}
    </g>
    {/* Telegraph poles and their wires. */}
    <g stroke="#1b0b26" strokeWidth="5">
      {/* The bar sits on top of the pole with insulators standing on it, as
          on real power lines: a bar lower down would read as a cross. */}
      {POLES.map((x) => <path key={x} d={`M${x} 498 V340 M${x - 26} 340 H${x + 26} M${x - 20} 340 V330 M${x - 7} 340 V330 M${x + 7} 340 V330 M${x + 20} 340 V330`} />)}
    </g>
    <path d={`M${POLES[0]} 332 ${POLES.slice(1).map((x, i) => `Q${(x + POLES[i]) / 2} 360 ${x} 332`).join(" ")}`} fill="none" stroke="#1b0b26" strokeWidth="1.5" />
  </Plane>
);

// The truck with its dust and speed streaks, as its own plane so it can
// drive across the scene as you scroll (it faces left: the dust trails right).
const truck = (
  <Plane>
    <HeroGlowDefs />
    {/* Dust kicked up behind the truck, and speed streaks. */}
    <g fill="#f0a050" opacity="0.18">
      <ellipse cx="1390" cy="530" rx="120" ry="26" />
      <ellipse cx="1470" cy="520" rx="90" ry="34" />
    </g>
    <g stroke="#ffd59a" strokeWidth="2" strokeLinecap="round" opacity="0.4">
      <path d="M1300 470 H1410 M1320 492 H1450 M1290 514 H1380" />
    </g>
    <g transform="translate(-300 -480) scale(1.32)">
      <TruckLayer />
    </g>
  </Plane>
);

const roadside = (
  <Plane>
    {/* Kilometre stones: white with a painted top, as on any highway. */}
    {[480, 1300].map((x) => (
      <g key={x}>
        <path d={`M${x} 600 V560 Q${x} 540 ${x + 18} 540 Q${x + 36} 540 ${x + 36} 560 V600 Z`} fill="#e9e2d4" />
        <path d={`M${x} 560 Q${x} 540 ${x + 18} 540 Q${x + 36} 540 ${x + 36} 560 Z`} fill="#c2563a" />
      </g>
    ))}
    <g fill="#120818">
      <path d="M0 600 Q60 560 120 590 Q180 556 250 592 Q320 566 400 600 Z" />
      <path d="M1100 600 Q1170 566 1240 594 Q1320 560 1400 596 Q1500 572 1600 600 Z" />
    </g>
  </Plane>
);

export const TRUCK_HIGHWAY: SceneLayer[] = [
  { depth: 26, art: sky },
  { depth: 16, art: hills },
  { depth: 6, art: road },
  { depth: 6, art: truck, move: { x: [30, -34] } },
  { depth: -8, art: roadside },
];
