/**
 * The plane nearest the viewer: a sandstone balustrade on the left and
 * marigold bushes with banana leaves on the right. Dark silhouettes framing
 * the bottom of the scene give it depth. Drawn past the viewBox bottom
 * (to y 1100) because this plane rises faster than the page on scroll, and
 * must never show a gap underneath.
 */

// Cusped arch openings in the balustrade, one every 86 units.
const ARCHES = [0, 1, 2, 3, 4, 5].map((i) => {
  const x = 22 + i * 86;
  return `M${x} 1100 V872 Q${x} 846 ${x + 25} 836 Q${x + 50} 846 ${x + 50} 872 V1100 Z`;
});

// [cx, cy, r, colour] marigold blooms on the bushes.
const BLOOMS: Array<[number, number, number, string]> = [
  [1236, 812, 8, "#ffb02e"], [1272, 796, 7, "#ff8a2e"], [1318, 790, 9, "#ffb02e"], [1360, 806, 7, "#ff7a3d"],
  [1402, 784, 8, "#ffc24a"], [1446, 800, 9, "#ff8a2e"], [1490, 790, 7, "#ffb02e"], [1532, 806, 8, "#ff7a3d"],
  [1296, 826, 6, "#ffc24a"], [1426, 822, 6, "#ffb02e"], [1566, 786, 7, "#ffc24a"],
];

export function ForegroundLayer() {
  return (
    <g id="foreground">
      {/* Balustrade: wall with arch openings (evenodd cuts the arches out). */}
      <path
        fillRule="evenodd"
        fill="url(#nk-fg)"
        d={`M-40 820 H548 V1100 H-40 Z ${ARCHES.join(" ")}`}
      />
      <rect x="-40" y="808" width="600" height="16" rx="3" fill="#1c0e2a" />
      <rect x="-40" y="808" width="600" height="2" fill="#ffcf84" opacity="0.4" />
      {/* Corner post with a small chhatri dome. */}
      <rect x="532" y="760" width="30" height="340" fill="url(#nk-fg)" />
      <path d="M526 762 Q547 726 568 762 Z" fill="#1c0e2a" />
      <line x1="547" y1="734" x2="547" y2="712" stroke="#1c0e2a" strokeWidth="3" />
      <rect x="532" y="760" width="2" height="60" fill="#ffcf84" opacity="0.3" />

      {/* Banana leaves rising behind the bushes. */}
      <g fill="url(#nk-leaf)">
        <ellipse cx="1500" cy="700" rx="34" ry="150" transform="rotate(28 1500 700)" />
        <ellipse cx="1590" cy="690" rx="30" ry="140" transform="rotate(-18 1590 690)" />
        <ellipse cx="1410" cy="740" rx="26" ry="110" transform="rotate(52 1410 740)" />
      </g>
      {/* Bushes: overlapping circles over a solid base. */}
      <g fill="url(#nk-fg)">
        <circle cx="1240" cy="850" r="52" /><circle cx="1320" cy="830" r="62" />
        <circle cx="1410" cy="826" r="58" /><circle cx="1500" cy="834" r="60" />
        <circle cx="1580" cy="820" r="58" />
        {/* A mound under the bushes (a curve, not a box, so no hard edge shows). */}
        <path d="M1110 1100 C1140 930 1180 862 1240 850 H1650 V1100 Z" />
      </g>
      <g>
        {BLOOMS.map(([cx, cy, r, fill]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={fill} opacity="0.9" />
        ))}
      </g>
    </g>
  );
}
