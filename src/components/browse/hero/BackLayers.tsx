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

/** A coral haze between the mountains and the hall: atmospheric depth. */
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

// Warm light from the low sun (right of the hall) catching right-hand edges.
const RIM = "#ffb877";

/**
 * The Mughal-style hall with its lit doorway (the brand mark's doorway).
 * Detail over the silhouette so it reads as architecture, not a cut-out:
 * a cusped arcade framing the windows, ribs on the dome, a cornice, warm
 * rim light on the sun side, and lamplight spilling from the door.
 */
export function SkylineLayer() {
  const windows = [632, 668, 722, 860, 914, 950];
  return (
    <g id="skyline">
      <use href="#nk-skyline-shape" />
      {/* Cornice along the roofline and a plinth at the base. */}
      <rect x="606" y="606" width="388" height="5" fill="#3b1a4d" />
      <rect x="606" y="714" width="388" height="8" fill="#22102f" />
      {/* Dome ribs. */}
      <g fill="none" stroke="#3b1a4d" strokeWidth="2" opacity="0.8">
        <path d="M800 480 Q752 520 738 608" />
        <path d="M800 480 Q848 520 862 608" />
        <path d="M800 480 V608" />
      </g>
      {/* Cusped arch around each window: the arcade of the facade. */}
      <g fill="none" stroke="#45215a" strokeWidth="2">
        {windows.map((x) => (
          <path key={x} d={`M${x - 5} 704 V662 Q${x - 5} 646 ${x + 9} 638 Q${x + 23} 646 ${x + 23} 662 V704`} />
        ))}
      </g>
      {/* Rim light from the low sun (right): every sun-facing edge of the
          dome, side domes, minaret shafts, balconies and caps gets a warm
          line, brightest nearest the sun. This is what lifts the hall off
          the sky. */}
      <g fill="none" stroke={RIM} strokeLinecap="round">
        <path d="M812 480 C850 486 908 524 910 606" strokeWidth="3" opacity="0.75" />
        <path d="M803 446 V478" strokeWidth="1.5" opacity="0.6" />
        <path d="M958 548 C972 552 988 570 990 606" strokeWidth="2.5" opacity="0.75" />
        <path d="M656 548 C670 554 688 572 690 606" strokeWidth="1.5" opacity="0.4" />
        <path d="M1062 434 V720" strokeWidth="2.5" opacity="0.8" />
        <path d="M1060 406 C1068 410 1072 418 1072 424" strokeWidth="2" opacity="0.8" />
        <path d="M1066 469 H1074 M1066 521 H1074" strokeWidth="2" opacity="0.7" />
        <path d="M553 434 V720" strokeWidth="1.5" opacity="0.35" />
        <path d="M550 406 C556 410 562 418 562 424" strokeWidth="1.5" opacity="0.4" />
        <path d="M990 606 V714" strokeWidth="1.5" opacity="0.45" />
        <path d="M1170 662 V720" strokeWidth="1.5" opacity="0.5" />
      </g>
      {/* Lamplight: a halo round the doorway and a pool of light at its foot.
          The door itself blooms so it reads as the warmest light in the scene. */}
      <circle cx="800" cy="676" r="110" fill="url(#nk-lantern-glow)" opacity="0.45" />
      <g filter="url(#nk-bloom)">
        <path d="M766 722 V658 Q766 628 800 614 Q834 628 834 658 V722 Z" fill="#ffd28a" opacity="0.95" />
      </g>
      <path d="M774 722 V662 Q774 640 800 628 Q826 640 826 662 V722 Z" fill="#ffe3ac" opacity="0.6" />
      <ellipse cx="800" cy="740" rx="120" ry="10" fill="#ffd28a" opacity="0.26" />
      <g fill="#ffcf84" opacity="0.85">
        {windows.map((x) => (
          <rect key={x} x={x} y="652" width="18" height="36" rx="9" />
        ))}
      </g>
      {/* Each window throws a faint glow on the stone around it. */}
      <g fill="url(#nk-lantern-glow)" opacity="0.28">
        {windows.map((x) => (
          <circle key={x} cx={x + 9} cy="670" r="26" />
        ))}
      </g>
    </g>
  );
}
