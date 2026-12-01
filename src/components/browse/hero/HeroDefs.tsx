/**
 * Shared gradients, patterns and shapes for the dusk scene.
 * Every id starts with "nk-" because inline SVG ids are global to the page.
 * Colours come from design/hero-dusk-concept.svg and the dusk tokens.
 */
export function HeroDefs() {
  return (
    <defs>
      <linearGradient id="nk-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#171338" />
        <stop offset="0.30" stopColor="#4a2468" />
        <stop offset="0.55" stopColor="#b43f6d" />
        <stop offset="0.76" stopColor="#ee7f6b" />
        <stop offset="0.9" stopColor="#f7bf7a" />
      </linearGradient>
      <radialGradient id="nk-sun-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffe6a8" stopOpacity="0.95" />
        <stop offset="0.35" stopColor="#ffb877" stopOpacity="0.5" />
        <stop offset="1" stopColor="#ff8a6b" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="nk-ray" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#ffe0a0" stopOpacity="0.38" />
        <stop offset="1" stopColor="#ffe0a0" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="nk-lantern-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd27a" stopOpacity="0.9" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="nk-lantern-body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe9b0" />
        <stop offset="1" stopColor="#ff9d3a" />
      </linearGradient>
      <linearGradient id="nk-fade-bottom" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b1020" stopOpacity="0" />
        <stop offset="1" stopColor="#0b1020" stopOpacity="1" />
      </linearGradient>
      <filter id="nk-soft" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
      <filter id="nk-haze" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
      {/* Bloom: a blurred copy of a light source laid under the sharp one,
          so lamps and the sun glow instead of sitting flat on the sky. */}
      <filter id="nk-bloom" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="12" result="glow" />
        <feMerge>
          <feMergeNode in="glow" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      {/* God rays are blurred hard so their edges read as light, not paper. */}
      <filter id="nk-ray-blur" x="-30%" y="-10%" width="160%" height="120%">
        <feGaussianBlur stdDeviation="9" />
      </filter>
      {/* Low mist between the street and the foreground. */}
      <linearGradient id="nk-mist" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#d48aa8" stopOpacity="0" />
        <stop offset="0.5" stopColor="#c27ba6" stopOpacity="0.32" />
        <stop offset="1" stopColor="#6a3a7e" stopOpacity="0" />
      </linearGradient>
      {/* Sun-facing slopes of the mountains. */}
      <linearGradient id="nk-slope-lit" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f2a08a" stopOpacity="0.55" />
        <stop offset="1" stopColor="#b45a8a" stopOpacity="0" />
      </linearGradient>
      <path id="nk-petal" d="M0 0 C6 -9 15 -5 13 6 C9 13 0 11 0 0 Z" />
      {/* Atmosphere: soft-edged clouds and a coral haze band between planes. */}
      <radialGradient id="nk-cloud" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd4c2" stopOpacity="0.55" />
        <stop offset="0.6" stopColor="#f29a9a" stopOpacity="0.22" />
        <stop offset="1" stopColor="#f29a9a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="nk-haze-band" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ee7f6b" stopOpacity="0" />
        <stop offset="0.55" stopColor="#f29a7a" stopOpacity="0.34" />
        <stop offset="1" stopColor="#b43f6d" stopOpacity="0" />
      </linearGradient>
      {/* Foreground silhouettes: darkest plane, lit faintly from above. */}
      <linearGradient id="nk-fg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1c0e2a" />
        <stop offset="1" stopColor="#0b1020" />
      </linearGradient>
      <linearGradient id="nk-leaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#24123a" />
        <stop offset="1" stopColor="#0e0819" />
      </linearGradient>
      {/* Wet street: violet asphalt catching the last of the sky. */}
      <linearGradient id="nk-street" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a1d52" />
        <stop offset="1" stopColor="#0b1020" />
      </linearGradient>
      {/* A light's reflection on the wet road: bright at the kerb, fading down. */}
      <linearGradient id="nk-streak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffd28a" stopOpacity="0.55" />
        <stop offset="1" stopColor="#ffd28a" stopOpacity="0" />
      </linearGradient>
      {/* The cinema's hand-painted billboard: a sunset painted in poster colours. */}
      <linearGradient id="nk-billboard" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f0a050" />
        <stop offset="0.55" stopColor="#c23a4a" />
        <stop offset="1" stopColor="#4a1a52" />
      </linearGradient>
      {/* The town's silhouette (havelis, cinema, rooftop tanks and antennas),
          drawn once and reused for its reflection in the wet street. Flat
          roofs only: nothing here may read as a dome or minaret. */}
      <g id="nk-town-shape" fill="#2a1238">
        <rect x="372" y="616" width="112" height="106" />
        <rect x="388" y="610" width="80" height="8" />
        <rect x="392" y="598" width="26" height="14" />
        <ellipse cx="405" cy="598" rx="13" ry="4" />
        <rect x="474" y="566" width="150" height="156" />
        <rect x="470" y="558" width="158" height="10" />
        <rect x="500" y="538" width="32" height="20" />
        <ellipse cx="516" cy="538" rx="16" ry="5" />
        <rect x="620" y="520" width="360" height="202" />
        <rect x="610" y="512" width="380" height="10" />
        <rect x="728" y="462" width="144" height="52" />
        <rect x="748" y="450" width="104" height="14" />
        <rect x="976" y="572" width="118" height="150" />
        <rect x="972" y="564" width="126" height="10" />
        <rect x="1056" y="544" width="30" height="20" />
        <ellipse cx="1071" cy="544" rx="15" ry="5" />
        <rect x="1090" y="640" width="146" height="82" />
        <rect x="1086" y="634" width="154" height="8" />
        <rect x="1180" y="618" width="24" height="16" />
        <ellipse cx="1192" cy="618" rx="12" ry="4" />
        {/* TV antennas: a mast with three bars that shorten towards the top,
            like a fishbone. Never a single crossbar, which reads as a cross
            (CLAUDE.md: nothing in the art may read as religious). */}
        <g fill="none" stroke="#2a1238" strokeWidth="2">
          <path d="M600 558 V506 M592 512 H608 M588 520 H612 M584 528 H616" />
          <path d="M1000 564 V512 M992 518 H1008 M988 526 H1012 M984 534 H1016" />
          <path d="M460 610 V574 M454 580 H466 M451 587 H469 M448 594 H472" />
        </g>
      </g>
    </defs>
  );
}
