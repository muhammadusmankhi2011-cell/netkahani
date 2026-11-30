/** Near layers of the dusk scene: these will move fastest in the Milestone 1b parallax. */

// Crowns of the near tree line, reused for their rim light.
const CROWNS: Array<[number, number, number]> = [
  [130, 690, 46], [190, 676, 56], [262, 694, 44], [330, 700, 38],
  [1250, 700, 40], [1320, 684, 54], [1400, 696, 46], [1480, 690, 52],
];

export function TreesLayer() {
  return (
    <g id="trees">
      <TreeShapes />
      <g fill="none" stroke="#ffb877" strokeWidth="2" strokeLinecap="round" opacity="0.4">
        {CROWNS.map(([cx, cy, r]) => (
          <path key={cx} d={`M${cx + r * 0.2} ${cy - r * 0.98} A${r} ${r} 0 0 1 ${cx + r * 0.9} ${cy - r * 0.42}`} />
        ))}
        <path d="M1199 738 Q1207 650 1194 584" strokeWidth="1.5" />
      </g>
    </g>
  );
}

function TreeShapes() {
  return (
    <g fill="#2b1340">
      <circle cx="130" cy="690" r="46" /><circle cx="190" cy="676" r="56" />
      <circle cx="262" cy="694" r="44" /><circle cx="330" cy="700" r="38" />
      <rect x="0" y="700" width="420" height="40" />
      <circle cx="1250" cy="700" r="40" /><circle cx="1320" cy="684" r="54" />
      <circle cx="1400" cy="696" r="46" /><circle cx="1480" cy="690" r="52" />
      <rect x="1180" y="700" width="420" height="40" />
      <path d="M1195 740 Q1203 650 1190 580" stroke="#2b1340" strokeWidth="7" fill="none" strokeLinecap="round" />
      <ellipse cx="1170" cy="572" rx="42" ry="9" transform="rotate(-24 1170 572)" />
      <ellipse cx="1218" cy="572" rx="42" ry="9" transform="rotate(24 1218 572)" />
      <ellipse cx="1184" cy="556" rx="38" ry="8" transform="rotate(-62 1184 556)" />
      <ellipse cx="1204" cy="556" rx="38" ry="8" transform="rotate(62 1204 556)" />
    </g>
  );
}

export function WallLayer() {
  return (
    <g id="wall">
      <rect x="0" y="722" width="1600" height="24" fill="#20102e" />
      <rect x="0" y="722" width="1600" height="3" fill="#ffcf84" opacity="0.35" />
    </g>
  );
}

/** Reflecting pool: the hall mirrored, blurred and faded, with light ripples. */
export function PoolLayer() {
  const ripples: Array<[number, number, number]> = [
    [700, 900, 770], [660, 940, 796], [720, 880, 826], [610, 990, 858], [1060, 1220, 780], [1020, 1260, 812],
  ];
  return (
    <g id="pool">
      {/* Local clip: kept in this plane's own SVG so it always resolves. */}
      <defs>
        <clipPath id="nk-below-horizon">
          <rect x="0" y="742" width="1600" height="400" />
        </clipPath>
      </defs>
      <rect x="0" y="742" width="1600" height="158" fill="url(#nk-water)" />
      <g clipPath="url(#nk-below-horizon)">
        <g transform="translate(0 1484) scale(1 -1)" opacity="0.28" filter="url(#nk-soft)">
          <use href="#nk-skyline-shape" />
        </g>
      </g>
      {/* The lit doorway, reflected as a broken column of light. */}
      <g fill="#ffd28a" opacity="0.32">
        <rect x="782" y="750" width="36" height="5" rx="2.5" />
        <rect x="786" y="762" width="28" height="4" rx="2" />
        <rect x="780" y="774" width="40" height="4" rx="2" opacity="0.8" />
        <rect x="789" y="788" width="22" height="3" rx="1.5" opacity="0.7" />
        <rect x="784" y="804" width="32" height="3" rx="1.5" opacity="0.5" />
      </g>
      <g stroke="#ffcf84" strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round">
        {ripples.map(([x1, x2, y]) => (
          <line key={`${x1}-${y}`} x1={x1} y1={y} x2={x2} y2={y} />
        ))}
      </g>
      <rect x="0" y="742" width="1600" height="158" fill="url(#nk-fade-bottom)" opacity="0.7" />
      {/* Midnight below the frame: this plane sinks on scroll, so it must
          never reveal an edge under the pool. */}
      <rect x="0" y="899" width="1600" height="250" fill="#0b1020" />
    </g>
  );
}

/**
 * Jali pillars framing the scene. Each is its own slim SVG pinned to a screen
 * edge, because the scene itself is cropped like background-size: cover and
 * would cut the pillars off on wide or short screens. Hidden on phones, where
 * every pixel of width goes to the hall. The pattern lives here (not in
 * HeroDefs) so each pillar SVG is self-contained.
 */
function Pillar({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  return (
    <svg
      viewBox="0 0 60 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className={`absolute inset-y-0 hidden h-full w-[clamp(2.25rem,3.6vw,3.75rem)] md:block ${left ? "left-0" : "right-0 -scale-x-100"}`}
    >
      <defs>
        <pattern id={`nk-jali-${side}`} width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill="#1d0e2b" />
          <path d="M14 3 L25 14 L14 25 L3 14 Z" fill="#3c1f52" />
          <circle cx="14" cy="14" r="2.4" fill="#1d0e2b" />
        </pattern>
      </defs>
      <rect width="52" height="900" fill={`url(#nk-jali-${side})`} />
      {/* Inner edge: a dark reveal with a faint gold line catching lantern light. */}
      <rect x="50" width="10" height="900" fill="#0f0719" />
      <rect x="50" width="1.5" height="900" fill="#ffcf84" opacity="0.25" />
    </svg>
  );
}

export function PillarsLayer() {
  return (
    <>
      {/* Edge vignette (was an SVG rect; CSS keeps it pinned to the screen). */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(11_7_22/0.4),transparent_22%,transparent_78%,rgb(11_7_22/0.45))]" />
      <Pillar side="left" />
      <Pillar side="right" />
    </>
  );
}

/**
 * A hanging lantern. The outer <g> places it; the inner one sways from the
 * top of its string (CSS transform on a separate group, so it doesn't fight
 * the placement). The glow flickers like a flame. Both pause off screen and
 * stop under reduced motion (globals.css). `phase` offsets the two lanterns.
 */
function Lantern({ x, drop, phase }: { x: number; drop: number; phase: string }) {
  return (
    <g transform={`translate(${x} ${drop})`}>
      <g className="nk-sway" style={{ animationDelay: phase }}>
        <circle cy="210" r="120" fill="url(#nk-lantern-glow)" className="nk-flicker" style={{ animationDelay: phase }} />
        <line y1={-drop - 120} y2="150" stroke="#0f0719" strokeWidth="3" />
        <path d="M-18 150 L18 150 L10 138 L-10 138 Z" fill="#0f0719" />
        <path d="M-26 150 H26 L34 206 Q0 236 -34 206 Z" fill="url(#nk-lantern-body)" />
        <path d="M-12 156 V222 M0 154 V230 M12 156 V222" stroke="#8a3a1a" strokeWidth="1.5" opacity="0.6" />
        <path d="M-18 232 L18 232 L8 246 L-8 246 Z" fill="#0f0719" />
      </g>
    </g>
  );
}

export function LanternsLayer() {
  return (
    <g id="lanterns">
      {/* The left lantern hangs right of the headline (desktop) and below the
          navbar (phones), so it never touches text. */}
      <Lantern x={760} drop={-20} phase="0s" />
      <Lantern x={1392} drop={40} phase="-2.3s" />
    </g>
  );
}

// [x, y, rotation, scale] for each marigold petal, gold then orange.
const GOLD_PETALS = [
  [330, 300, 20, 1], [470, 220, 140, 0.8], [610, 340, 280, 1.1], [760, 250, 60, 0.7], [900, 360, 200, 1],
  [1010, 260, 320, 0.9], [1130, 380, 100, 1], [1260, 300, 240, 1.2], [1340, 420, 10, 0.8], [1470, 470, 170, 0.9],
] as const;
const ORANGE_PETALS = [
  [1000, 330, 330, 1.3], [640, 200, 90, 1], [700, 410, 220, 0.8], [860, 480, 30, 1.1], [1060, 440, 150, 0.7],
  [1200, 500, 260, 1], [1420, 330, 50, 1.2], [1110, 250, 120, 0.7], [980, 560, 300, 0.9], [1010, 650, 190, 1.4],
  [1290, 630, 70, 1.5], [1440, 560, 250, 1.6],
] as const;

export function PetalsLayer() {
  const petal = ([x, y, r, s]: readonly [number, number, number, number]) => (
    <use key={`${x}-${y}`} href="#nk-petal" transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />
  );
  return (
    <g id="petals">
      <g fill="#ffb02e" opacity="0.9">{GOLD_PETALS.map(petal)}</g>
      <g fill="#ff7a3d" opacity="0.85">{ORANGE_PETALS.map(petal)}</g>
    </g>
  );
}
