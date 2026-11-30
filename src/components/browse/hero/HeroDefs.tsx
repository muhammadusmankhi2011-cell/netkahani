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
      <linearGradient id="nk-water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a1d52" />
        <stop offset="1" stopColor="#0d0618" />
      </linearGradient>
      <radialGradient id="nk-lantern-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffd27a" stopOpacity="0.9" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="nk-lantern-body" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffe9b0" />
        <stop offset="1" stopColor="#ff9d3a" />
      </linearGradient>
      <linearGradient id="nk-vignette" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#0b0716" stopOpacity="0.75" />
        <stop offset="0.3" stopColor="#0b0716" stopOpacity="0" />
        <stop offset="0.75" stopColor="#0b0716" stopOpacity="0" />
        <stop offset="1" stopColor="#0b0716" stopOpacity="0.55" />
      </linearGradient>
      <linearGradient id="nk-fade-bottom" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b1020" stopOpacity="0" />
        <stop offset="1" stopColor="#0b1020" stopOpacity="1" />
      </linearGradient>
      {/* Jali: the pierced stone lattice used on the pillars. */}
      <pattern id="nk-jali" width="28" height="28" patternUnits="userSpaceOnUse">
        <rect width="28" height="28" fill="#1d0e2b" />
        <path d="M14 3 L25 14 L14 25 L3 14 Z" fill="#3c1f52" />
        <circle cx="14" cy="14" r="2.4" fill="#1d0e2b" />
      </pattern>
      <filter id="nk-soft" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
      <filter id="nk-haze" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
      <clipPath id="nk-below-horizon">
        <rect x="0" y="742" width="1600" height="158" />
      </clipPath>
      <path id="nk-petal" d="M0 0 C6 -9 15 -5 13 6 C9 13 0 11 0 0 Z" />
      {/* The hall, drawn once and reused for its reflection in the pool. */}
      <g id="nk-skyline-shape" fill="#2a1238">
        <rect x="610" y="610" width="380" height="112" />
        <path d="M690 610 C690 520 758 478 800 478 C842 478 910 520 910 610 Z" />
        <line x1="800" y1="478" x2="800" y2="446" stroke="#2a1238" strokeWidth="4" />
        <circle cx="800" cy="441" r="6" />
        <path d="M610 610 C610 566 634 546 650 546 C666 546 690 566 690 610 Z" />
        <line x1="650" y1="546" x2="650" y2="528" stroke="#2a1238" strokeWidth="3" />
        <path d="M910 610 C910 566 934 546 950 546 C966 546 990 566 990 610 Z" />
        <line x1="950" y1="546" x2="950" y2="528" stroke="#2a1238" strokeWidth="3" />
        <rect x="606" y="592" width="12" height="18" />
        <ellipse cx="612" cy="590" rx="9" ry="8" />
        <rect x="982" y="592" width="12" height="18" />
        <ellipse cx="988" cy="590" rx="9" ry="8" />
        <rect x="534" y="430" width="22" height="292" />
        <rect x="526" y="520" width="38" height="8" />
        <rect x="526" y="468" width="38" height="8" />
        <ellipse cx="545" cy="418" rx="17" ry="15" />
        <line x1="545" y1="404" x2="545" y2="384" stroke="#2a1238" strokeWidth="3" />
        <rect x="1044" y="430" width="22" height="292" />
        <rect x="1036" y="520" width="38" height="8" />
        <rect x="1036" y="468" width="38" height="8" />
        <ellipse cx="1055" cy="418" rx="17" ry="15" />
        <line x1="1055" y1="404" x2="1055" y2="384" stroke="#2a1238" strokeWidth="3" />
        <rect x="430" y="660" width="104" height="62" />
        <rect x="1066" y="660" width="104" height="62" />
      </g>
    </defs>
  );
}
