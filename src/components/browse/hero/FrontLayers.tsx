/** Near layers of the dusk scene: these will move fastest in the Milestone 1b parallax. */

export function TreesLayer() {
  return (
    <g id="trees" fill="#2b1340">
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
      <rect x="0" y="742" width="1600" height="158" fill="url(#nk-water)" />
      <g clipPath="url(#nk-below-horizon)">
        <g transform="translate(0 1484) scale(1 -1)" opacity="0.28" filter="url(#nk-soft)">
          <use href="#nk-skyline-shape" />
        </g>
      </g>
      <g stroke="#ffcf84" strokeOpacity="0.22" strokeWidth="2" strokeLinecap="round">
        {ripples.map(([x1, x2, y]) => (
          <line key={`${x1}-${y}`} x1={x1} y1={y} x2={x2} y2={y} />
        ))}
      </g>
      <rect x="0" y="742" width="1600" height="158" fill="url(#nk-fade-bottom)" opacity="0.7" />
    </g>
  );
}

/**
 * Jali pillars framing the scene. Shifted 40 units outward from the concept so
 * they stay slim and clear of the hero text's left edge.
 */
export function PillarsLayer() {
  return (
    <g id="pillars">
      <rect width="1600" height="900" fill="url(#nk-vignette)" />
      <g transform="translate(-40 0)">
        <rect width="84" height="900" fill="url(#nk-jali)" />
        <rect x="84" width="10" height="900" fill="#0f0719" />
      </g>
      <g transform="translate(40 0)">
        <rect x="1516" width="84" height="900" fill="url(#nk-jali)" />
        <rect x="1506" width="10" height="900" fill="#0f0719" />
      </g>
    </g>
  );
}

function Lantern({ x, drop }: { x: number; drop: number }) {
  return (
    <g transform={`translate(${x} ${drop})`}>
      {/* The hero's one "living" element: a slow 6s glow, stopped under reduced motion. */}
      <circle cy="210" r="120" fill="url(#nk-lantern-glow)" className="animate-glow" />
      <line y1={-drop} y2="150" stroke="#0f0719" strokeWidth="3" />
      <path d="M-18 150 L18 150 L10 138 L-10 138 Z" fill="#0f0719" />
      <path d="M-26 150 H26 L34 206 Q0 236 -34 206 Z" fill="url(#nk-lantern-body)" />
      <path d="M-12 156 V222 M0 154 V230 M12 156 V222" stroke="#8a3a1a" strokeWidth="1.5" opacity="0.6" />
      <path d="M-18 232 L18 232 L8 246 L-8 246 Z" fill="#0f0719" />
    </g>
  );
}

export function LanternsLayer() {
  return (
    <g id="lanterns">
      <Lantern x={206} drop={0} />
      <Lantern x={1392} drop={40} />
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
