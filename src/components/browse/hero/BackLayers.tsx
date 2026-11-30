/** Far layers of the dusk scene: these will move slowest in the Milestone 1b parallax. */

const STARS: Array<[number, number, number]> = [
  [140, 80, 1.6], [320, 140, 1.2], [470, 60, 1.8], [640, 120, 1.2], [860, 70, 1.6], [1010, 150, 1.2],
  [1240, 90, 1.8], [1420, 140, 1.4], [1540, 60, 1.2], [230, 220, 1], [760, 210, 1], [1330, 230, 1],
];

export function SkyLayer() {
  return (
    <g id="sky-layer">
      <rect width="1600" height="900" fill="url(#nk-sky)" />
      <g fill="#fff3d6" opacity="0.7">
        {STARS.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    </g>
  );
}

// [cx, cy, rx, ry]: long, low cloud bands in the rose part of the sky.
const CLOUDS: Array<[number, number, number, number]> = [
  [260, 300, 300, 30], [620, 236, 220, 20], [1080, 330, 340, 34], [1420, 250, 240, 22], [820, 410, 380, 28],
];

export function CloudsLayer() {
  return (
    <g id="clouds">
      {CLOUDS.map(([cx, cy, rx, ry]) => (
        <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#nk-cloud)" />
      ))}
    </g>
  );
}

/** A coral haze between the mountains and the town: atmospheric depth. */
export function HazeLayer() {
  return <rect id="haze" x="0" y="540" width="1600" height="190" fill="url(#nk-haze-band)" />;
}

// God rays from the low sun: [far-left x, far-right x, opacity]. Blurred and
// uneven, so they read as light through dust rather than cut paper.
const RAYS: Array<[number, number, number]> = [
  [640, 720, 0.5], [780, 900, 0.8], [990, 1060, 0.55], [1150, 1260, 0.9], [1340, 1420, 0.5], [1560, 1700, 0.7],
];

export function SunLayer() {
  return (
    <g id="sun-layer">
      {/* Wide, faint bloom first: warms the whole lower sky around the sun. */}
      <circle cx="1140" cy="585" r="460" fill="url(#nk-sun-glow)" opacity="0.35" />
      <circle cx="1140" cy="585" r="230" fill="url(#nk-sun-glow)" />
      <g filter="url(#nk-ray-blur)">
        {RAYS.map(([a, b, o]) => (
          <polygon key={a} points={`1140,585 ${a},-40 ${b},-40`} fill="url(#nk-ray)" opacity={o} />
        ))}
      </g>
      <circle cx="1140" cy="585" r="64" fill="#ffe3ac" opacity="0.95" filter="url(#nk-bloom)" />
    </g>
  );
}

export function MountainsLayer() {
  return (
    <g id="mountains-far">
      {/* Farthest range: blurred by distance. */}
      <path
        d="M0 620 L170 540 L300 590 L470 480 L640 580 L790 515 L960 600 L1180 530 L1360 590 L1600 510 L1600 740 L0 740 Z"
        fill="#7a3f86"
        opacity="0.5"
        filter="url(#nk-haze)"
      />
      {/* Sun-side faces of the far peaks catch the last light. */}
      <g fill="url(#nk-slope-lit)" filter="url(#nk-soft)">
        <path d="M470 480 L640 580 L540 600 Z" />
        <path d="M790 515 L960 600 L860 612 Z" />
        <path d="M1180 530 L1060 590 L1140 604 Z" />
        <path d="M1600 510 L1360 590 L1480 600 Z" />
      </g>
      {/* A coral haze band separates the two ranges. */}
      <rect x="0" y="560" width="1600" height="90" fill="url(#nk-haze-band)" opacity="0.7" />
      <path
        d="M0 665 L230 598 L430 648 L650 592 L890 658 L1110 606 L1350 662 L1600 618 L1600 760 L0 760 Z"
        fill="#53287a"
        opacity="0.85"
      />
      <g fill="#9a4c8e" opacity="0.45">
        <path d="M230 598 L430 648 L310 664 Z" />
        <path d="M650 592 L890 658 L740 668 Z" />
        <path d="M1110 606 L1000 640 L1080 652 Z" />
        <path d="M1600 618 L1350 662 L1500 668 Z" />
      </g>
    </g>
  );
}

// Kites over the rooftops: [x, y, scale, tilt, left half, right half].
// Two-tone diamonds like a paper patang, dark against the bright sky.
const KITES: Array<[number, number, number, number, string, string]> = [
  [1010, 160, 1, -12, "#7a1630", "#c2456a"],
  [1250, 96, 0.7, 10, "#2f6f6a", "#e0884a"],
  [930, 330, 0.55, 14, "#4a2468", "#e0884a"],
  [1540, 420, 0.8, -6, "#7a1630", "#2a1238"],
];

/** Kites, each on a long string that falls away toward a rooftop. */
export function KitesLayer() {
  return (
    <g id="kites">
      {KITES.map(([x, y, s, r, a, b]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          <path d="M0 20 Q-60 120 -170 320" fill="none" stroke="#1b0b26" strokeWidth="1" opacity="0.35" />
          <path d="M0 -18 L-13 0 L0 22 Z" fill={a} />
          <path d="M0 -18 L13 0 L0 22 Z" fill={b} />
          <path d="M0 -18 V22 M-13 0 Q0 -6 13 0" fill="none" stroke="#1b0b26" strokeWidth="1" opacity="0.6" />
          <path d="M0 22 Q6 32 0 40 Q-6 48 2 56" fill="none" stroke={a} strokeWidth="1.5" />
          <path d="M-4 34 L4 30 M-4 46 L4 42" stroke={b} strokeWidth="2" />
        </g>
      ))}
    </g>
  );
}
