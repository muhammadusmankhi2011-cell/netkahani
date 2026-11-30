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

/** The Mughal-style hall with its lit doorway (the brand mark's doorway). */
export function SkylineLayer() {
  const windows = [632, 668, 722, 860, 914, 950];
  return (
    <g id="skyline">
      <use href="#nk-skyline-shape" />
      <path
        d="M766 722 V658 Q766 628 800 614 Q834 628 834 658 V722 Z"
        fill="#ffd28a"
        opacity="0.92"
      />
      <g fill="#ffcf84" opacity="0.85">
        {windows.map((x) => (
          <rect key={x} x={x} y="652" width="18" height="36" rx="9" />
        ))}
      </g>
    </g>
  );
}
