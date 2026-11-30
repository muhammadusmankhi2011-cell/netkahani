/**
 * Mountains at dawn, the first genre scene: snow peaks catching first light
 * (pink and gold on their east faces), blue ridges below, mist in the
 * valley, and deodar cedars in the foreground. Original artwork, grouped by
 * id so the layers can be animated separately later.
 *
 * The viewBox starts below the empty top of the sky and is anchored to the
 * top, so wide, short headers keep the peaks and lose only the foot of the
 * scene (which sits under the header's fade anyway).
 * Ids are prefixed `nk-md-` because inline SVG ids are page-global.
 * The mist band is the one living element: it drifts slowly (CSS, transform
 * only) and stops under reduced motion and on phones (globals.css).
 */

// A deodar: a narrow tiered cone. [x, base y, height]. The left ones stay
// low so they never stand behind the heading.
const DEODARS: Array<[number, number, number]> = [
  [40, 900, 320], [120, 900, 250], [1370, 900, 400], [1460, 900, 500], [1550, 900, 420],
];

function deodar([x, y, h]: [number, number, number]) {
  const tiers = 5;
  const d = Array.from({ length: tiers }, (_, i) => {
    const top = y - h + (i * h) / tiers;
    const half = 10 + i * (h / 11);
    return `M${x} ${top} L${x + half} ${top + h / tiers + 14} H${x - half} Z`;
  }).join(" ");
  return <path key={x} d={`${d} M${x - 4} ${y - 30} h8 V${y} h-8 Z`} />;
}

export function MountainsDawnArt() {
  return (
    <svg viewBox="0 180 1600 720" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id="nk-md-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2350" />
          <stop offset="0.4" stopColor="#5a4d8f" />
          <stop offset="0.7" stopColor="#e39a9a" />
          <stop offset="0.88" stopColor="#ffd3a1" />
        </linearGradient>
        <radialGradient id="nk-md-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff2cf" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#ffc98f" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffb08a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nk-md-snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe1d2" />
          <stop offset="1" stopColor="#b48cb8" />
        </linearGradient>
        <linearGradient id="nk-md-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2c6d0" stopOpacity="0" />
          <stop offset="0.5" stopColor="#f2c6d0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#f2c6d0" stopOpacity="0" />
        </linearGradient>
        <filter id="nk-md-blur" x="-10%" y="-50%" width="120%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      <g id="dawn-sky">
        <rect width="1600" height="900" fill="url(#nk-md-sky)" />
        <circle cx="1240" cy="560" r="320" fill="url(#nk-md-sun)" />
      </g>

      <g id="peaks">
        {/* Shadow side of the massif. */}
        <path d="M0 640 L260 430 L380 500 L620 230 L780 380 L900 300 L1100 520 L1260 420 L1600 600 V900 H0 Z" fill="#4a4a8a" />
        {/* East faces in first light (the sun is to the right). */}
        <g fill="url(#nk-md-snow)">
          <path d="M620 230 L780 380 L700 400 L660 330 Z" />
          <path d="M900 300 L1100 520 L990 500 L940 400 Z" />
          <path d="M260 430 L380 500 L320 520 Z" />
          <path d="M1260 420 L1450 520 L1340 520 Z" />
        </g>
        {/* Snow caps on the shadow side: cooler, lilac. */}
        <g fill="#8f86c2" opacity="0.8">
          <path d="M620 230 L560 300 L600 296 L620 320 L640 290 Z" />
          <path d="M900 300 L860 350 L890 346 L910 368 Z" />
        </g>
      </g>

      <g id="ridges">
        <path d="M0 700 L180 620 L380 670 L560 600 L760 660 L980 610 L1200 670 L1400 620 L1600 660 V900 H0 Z" fill="#3a3a78" />
        <path d="M180 620 L380 670 L300 676 Z M560 600 L760 660 L660 664 Z M980 610 L1200 670 L1080 672 Z" fill="#7a6aa8" opacity="0.55" />
      </g>

      <g id="valley-mist" className="nk-mist-drift">
        <rect x="-200" y="640" width="2000" height="120" fill="url(#nk-md-mist)" />
      </g>

      <g id="near-ridge">
        <path d="M0 780 L240 720 L520 760 L800 710 L1080 760 L1340 720 L1600 750 V900 H0 Z" fill="#232551" />
        <path d="M240 720 L520 760 M800 710 L1080 760 M1340 720 L1600 750" stroke="#ffc9a8" strokeOpacity="0.35" strokeWidth="2" fill="none" />
      </g>

      <g id="deodars" fill="#141634">
        {DEODARS.map(deodar)}
      </g>
    </svg>
  );
}
