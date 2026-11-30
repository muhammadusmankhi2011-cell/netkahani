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

export function SunLayer() {
  return (
    <g id="sun-layer">
      <circle cx="1140" cy="585" r="230" fill="url(#nk-sun-glow)" />
      <circle cx="1140" cy="585" r="64" fill="#ffe3ac" opacity="0.92" />
      <g fill="url(#nk-ray)">
        <polygon points="1140,585 760,0 900,0" />
        <polygon points="1140,585 980,0 1100,0" />
        <polygon points="1140,585 1230,0 1370,0" />
        <polygon points="1140,585 1500,60 1600,200" />
      </g>
    </g>
  );
}

export function MountainsLayer() {
  return (
    <g id="mountains-far">
      <path
        d="M0 620 L170 540 L300 590 L470 480 L640 580 L790 515 L960 600 L1180 530 L1360 590 L1600 510 L1600 740 L0 740 Z"
        fill="#7a3f86"
        opacity="0.5"
        filter="url(#nk-haze)"
      />
      <path
        d="M0 665 L230 598 L430 648 L650 592 L890 658 L1110 606 L1350 662 L1600 618 L1600 760 L0 760 Z"
        fill="#53287a"
        opacity="0.8"
      />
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
      {/* Rim light: dome, right side dome, right minaret. */}
      <g fill="none" stroke={RIM} strokeLinecap="round" opacity="0.55">
        <path d="M812 480 C850 486 908 524 910 606" strokeWidth="2.5" />
        <path d="M958 548 C972 552 988 570 990 606" strokeWidth="2" />
        <path d="M1062 432 V720" strokeWidth="2" />
        <path d="M553 432 V720" strokeWidth="1.2" opacity="0.5" />
      </g>
      {/* Lamplight: a halo round the doorway and a pool of light at its foot. */}
      <circle cx="800" cy="676" r="88" fill="url(#nk-lantern-glow)" opacity="0.4" />
      <path
        d="M766 722 V658 Q766 628 800 614 Q834 628 834 658 V722 Z"
        fill="#ffd28a"
        opacity="0.95"
      />
      <path d="M774 722 V662 Q774 640 800 628 Q826 640 826 662 V722 Z" fill="#ffe3ac" opacity="0.55" />
      <ellipse cx="800" cy="740" rx="96" ry="9" fill="#ffd28a" opacity="0.22" />
      <g fill="#ffcf84" opacity="0.85">
        {windows.map((x) => (
          <rect key={x} x={x} y="652" width="18" height="36" rx="9" />
        ))}
      </g>
    </g>
  );
}
