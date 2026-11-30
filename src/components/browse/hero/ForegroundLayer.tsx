/**
 * The plane nearest the viewer: we stand on a neighbouring rooftop. A
 * parapet with a diya on the left, layered marigold bushes and banana
 * leaves on the right.
 *
 * Why two corner SVGs instead of one full scene: the scene is cropped like
 * background-size: cover, so on phones the corners were cut off and the
 * foreground vanished. Each piece is pinned to its own screen corner (like
 * the jali pillars) and sized by the hero's height, so on desktop it lines
 * up with the scene's scale and on phones it still frames the bottom.
 * Both are drawn below the hero's bottom edge because this plane rises
 * faster than the page on scroll and must never show a gap underneath.
 */

// Openings in the parapet, one every 86 units: plain slots with softly
// rounded corners (pointed arches here would echo a mosque's arcade).
const OPENINGS = [0, 1, 2, 3, 4, 5].map((i) => {
  const x = 22 + i * 86;
  return `M${x} 1100 V856 Q${x} 846 ${x + 10} 846 H${x + 40} Q${x + 50} 846 ${x + 50} 856 V1100 Z`;
});

// Shared fill: plum at the top fading to exactly midnight at the hero's
// bottom (y 900), so the hand-over to the browse area has no seam.
function FgGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="740" x2="0" y2="900">
      <stop offset="0" stopColor="#26123a" />
      <stop offset="1" stopColor="#0b1020" />
    </linearGradient>
  );
}

// Desktop: sized to the scene's own scale (400 or 500 of its 900 units tall,
// 200 units hanging below the edge). Phones: smaller, so the two corners
// frame the cinema instead of covering it.
const PIECE = "absolute max-w-none";

function LeftPiece() {
  return (
    <svg
      viewBox="0 700 600 400"
      overflow="visible"
      aria-hidden="true"
      focusable="false"
      className={`${PIECE} left-0 aspect-[600/400] -bottom-[11%] h-[22%] lg:-bottom-[22.2%] lg:h-[44.4%]`}
    >
      <defs>
        <FgGradient id="nk-fg-l" />
        <radialGradient id="nk-diya-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ff9d3a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Leaves peeking up behind the parapet, a step paler (further back). */}
      <g fill="#3a1b50">
        <ellipse cx="120" cy="770" rx="22" ry="80" transform="rotate(-24 120 770)" />
        <ellipse cx="170" cy="760" rx="20" ry="90" transform="rotate(12 170 760)" />
        <ellipse cx="400" cy="780" rx="18" ry="70" transform="rotate(30 400 780)" />
      </g>
      <g fill="none" stroke="#ffb877" strokeWidth="1.5" opacity="0.35">
        <path d="M176 672 Q186 720 182 800" />
        <path d="M424 716 Q414 760 404 808" />
      </g>
      <path fillRule="evenodd" fill="url(#nk-fg-l)" d={`M-40 820 H548 V1100 H-40 Z ${OPENINGS.join(" ")}`} />
      {/* Rail with warm light along its top edge and a darker underside. */}
      <rect x="-40" y="806" width="600" height="18" rx="3" fill="#2b1540" />
      <rect x="-40" y="806" width="600" height="2.5" fill="#ffcf84" opacity="0.6" />
      <rect x="-40" y="822" width="600" height="3" fill="#0b1020" opacity="0.6" />
      {/* Corner post with a flat, stepped cap, lit on the sun side. */}
      <rect x="532" y="760" width="30" height="340" fill="url(#nk-fg-l)" />
      <rect x="524" y="752" width="46" height="9" rx="1.5" fill="#2b1540" />
      <rect x="530" y="744" width="34" height="8" rx="1.5" fill="#2b1540" />
      <path d="M530 744 H564 M570 752 V761" fill="none" stroke="#ffb877" strokeWidth="2" opacity="0.6" />
      <rect x="560" y="762" width="2" height="80" fill="#ffcf84" opacity="0.45" />
      {/* A clay diya on the rail: the foreground's own small light. */}
      <circle cx="440" cy="792" r="46" fill="url(#nk-diya-glow)" />
      <path d="M424 804 Q440 816 456 804 L452 798 H428 Z" fill="#5a2a1e" />
      <path d="M440 798 Q434 788 440 776 Q446 788 440 798 Z" fill="#ffd27a" filter="url(#nk-bloom)" />
    </svg>
  );
}

// [cx, cy, r, colour] marigold blooms on the front bushes.
const BLOOMS: Array<[number, number, number, string]> = [
  [1236, 812, 8, "#ffb02e"], [1272, 796, 7, "#ff8a2e"], [1318, 790, 9, "#ffb02e"], [1360, 806, 7, "#ff7a3d"],
  [1402, 784, 8, "#ffc24a"], [1446, 800, 9, "#ff8a2e"], [1490, 790, 7, "#ffb02e"], [1532, 806, 8, "#ff7a3d"],
  [1296, 826, 6, "#ffc24a"], [1426, 822, 6, "#ffb02e"], [1566, 786, 7, "#ffc24a"],
];

// [cx, cy, rx, ry, angle] banana leaves; each gets a midrib and a rim.
const LEAVES: Array<[number, number, number, number, number]> = [
  [1500, 700, 34, 150, 28], [1590, 690, 30, 140, -18], [1410, 740, 26, 110, 52],
];

function RightPiece() {
  return (
    <svg
      viewBox="1060 600 540 500"
      overflow="visible"
      aria-hidden="true"
      focusable="false"
      className={`${PIECE} right-0 aspect-[540/500] -bottom-[11.2%] h-[28%] lg:-bottom-[22.2%] lg:h-[55.6%]`}
    >
      <defs>
        <FgGradient id="nk-fg-r" />
      </defs>
      {/* Banana leaves rising behind the bushes, with midribs. */}
      {LEAVES.map(([cx, cy, rx, ry, a]) => (
        <g key={cx} transform={`rotate(${a} ${cx} ${cy})`}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#2c1442" />
          <path d={`M${cx} ${cy - ry} V${cy + ry}`} stroke="#45215e" strokeWidth="2" />
          <path
            d={`M${cx + rx * 0.3} ${cy - ry * 0.95} Q${cx + rx} ${cy - ry * 0.3} ${cx + rx * 0.9} ${cy + ry * 0.3}`}
            fill="none"
            stroke="#ffb877"
            strokeWidth="2"
            opacity="0.25"
          />
        </g>
      ))}
      {/* Back row of bushes: paler and smaller, so the bed has depth. */}
      <g fill="#33173f">
        <circle cx="1200" cy="826" r="40" /><circle cx="1280" cy="800" r="50" />
        <circle cx="1370" cy="796" r="48" /><circle cx="1460" cy="800" r="52" /><circle cx="1550" cy="790" r="50" />
      </g>
      {/* Front bushes over a mound (a curve, not a box, so no hard edge shows). */}
      <g fill="url(#nk-fg-r)">
        <circle cx="1240" cy="850" r="52" /><circle cx="1320" cy="830" r="62" />
        <circle cx="1410" cy="826" r="58" /><circle cx="1500" cy="834" r="60" />
        <circle cx="1580" cy="820" r="58" />
        <path d="M1110 1100 C1140 930 1180 862 1240 850 H1650 V1100 Z" />
      </g>
      <g fill="none" stroke="#ffb877" strokeWidth="2" strokeLinecap="round" opacity="0.45">
        <path d="M1250 798 A52 52 0 0 1 1286 828" />
        <path d="M1332 768 A62 62 0 0 1 1376 802" />
        <path d="M1422 768 A58 58 0 0 1 1462 800" />
        <path d="M1512 774 A60 60 0 0 1 1554 806" />
      </g>
      <g>
        {BLOOMS.map(([cx, cy, r, fill]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r={r} fill={fill} opacity="0.92" />
            <circle cx={cx + r * 0.3} cy={cy - r * 0.3} r={r * 0.38} fill="#ffe3ac" opacity="0.55" />
          </g>
        ))}
      </g>
    </svg>
  );
}

export function ForegroundLayer() {
  return (
    <>
      <LeftPiece />
      <RightPiece />
    </>
  );
}
