import { ChaiStallLayer } from "../hero/StreetLayers";
import { HeroGlowDefs, Plane, stars, type SceneLayer } from "./scene-kit";

/**
 * Drama: a roadside chai dhaba at night. The hero's chai stall, larger,
 * with woven charpai cots out front, two people talking over their tea, a
 * string of bulbs and a full moon (a full disc on purpose: CLAUDE.md rules
 * out crescents).
 */

const STARS = stars(23, 22, [0, 10, 1600, 220]);
const BULBS = Array.from({ length: 13 }, (_, i) => {
  const t = (i + 1) / 14;
  return [560 + t * 1040, 250 + Math.sin(t * Math.PI) * 60] as const;
});

/** A charpai: a woven cot on four legs, seen from the front. */
function Charpai({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="14" rx="3" fill="#5a3a22" />
      <path d={Array.from({ length: Math.floor(w / 14) }, (_, i) => `M${x + 6 + i * 14} ${y + 2} l8 10`).join(" ")} stroke="#c9a06a" strokeWidth="2" opacity="0.6" />
      <path d={`M${x + 6} ${y + 14} v34 M${x + w - 6} ${y + 14} v34`} stroke="#3a2416" strokeWidth="7" />
    </g>
  );
}

const sky = (
  <Plane>
    <defs>
      <linearGradient id="nk-cd-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b0f2a" />
        <stop offset="0.6" stopColor="#1e1846" />
        <stop offset="1" stopColor="#3a2350" />
      </linearGradient>
      <radialGradient id="nk-cd-moon" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#f3e3c0" stopOpacity="0.5" />
        <stop offset="1" stopColor="#f3e3c0" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect y="-80" width="1600" height="760" fill="url(#nk-cd-sky)" />
    <g fill="#fff3d6" opacity="0.75">
      {STARS.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
    </g>
    <circle cx="1280" cy="130" r="120" fill="url(#nk-cd-moon)" />
    <circle cx="1280" cy="130" r="42" fill="#f3e3c0" />
  </Plane>
);

const trees = (
  <Plane>
    <g fill="#141228">
      {[60, 170, 300, 430, 560, 1380, 1480, 1580].map((cx, i) => (
        <circle key={cx} cx={cx} cy={400 - (i % 3) * 18} r={70 + (i % 2) * 22} />
      ))}
      <rect y="400" width="1600" height="240" />
    </g>
  </Plane>
);

const dhaba = (
  <Plane>
    <HeroGlowDefs />
    {/* Warm light from the stall onto the ground. */}
    <ellipse cx="1050" cy="560" rx="420" ry="60" fill="#ffd28a" opacity="0.14" />
    <rect y="540" width="1600" height="100" fill="#1a1024" />
    <g transform="translate(104 -1038) scale(2)">
      <ChaiStallLayer />
    </g>
    <Charpai x={620} y={520} w={190} />
    <Charpai x={1300} y={524} w={170} />
    {/* Two people on the left charpai, cups in hand. */}
    <g fill="#0f0a18">
      <circle cx="670" cy="470" r="15" />
      <path d="M648 522 Q650 486 670 484 Q690 486 694 522 Z" />
      <circle cx="752" cy="474" r="14" />
      <path d="M730 522 Q732 490 752 488 Q772 490 774 522 Z" />
    </g>
    <g fill="#ffcf84">
      <rect x="690" y="500" width="7" height="9" rx="1" />
      <rect x="730" y="502" width="7" height="9" rx="1" />
    </g>
  </Plane>
);

const bulbs = (
  <Plane>
    <path d={`M560 250 ${BULBS.map(([x, y]) => `L${x.toFixed(0)} ${y.toFixed(0)}`).join(" ")} L1600 250`} fill="none" stroke="#0a0712" strokeWidth="1.5" />
    {BULBS.map(([x, y], i) => (
      <g key={x}>
        <circle cx={x} cy={y + 6} r="14" fill="#ffd27a" opacity="0.18" />
        <circle cx={x} cy={y + 6} r="4" fill={["#ffd27a", "#ff8a6b", "#9fe0c8"][i % 3]} />
      </g>
    ))}
  </Plane>
);

export const CHAI_DHABA: SceneLayer[] = [
  // The moon climbs over the dhaba as you scroll past.
  { depth: 24, art: sky, move: { y: [10, -6] } },
  { depth: 14, art: trees },
  { depth: 5, art: dhaba },
  { depth: -6, art: bulbs },
];
