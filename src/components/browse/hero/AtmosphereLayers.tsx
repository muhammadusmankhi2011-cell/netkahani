/**
 * Depth helpers for the dusk scene: a hazy far town behind the havelis, and
 * low mist lying between the street and the foreground. Both are paler than
 * the planes in front of them, which is what makes the eye read distance
 * (atmospheric perspective).
 */

// [x, top, width] of far flat-roofed blocks, left and right of the cinema.
// Every block runs down to the street line (y 722).
const FAR_BLOCKS: Array<[number, number, number]> = [
  [0, 628, 70], [64, 606, 96], [154, 640, 70], [218, 614, 110], [322, 596, 60],
  [1230, 600, 80], [1304, 626, 96], [1394, 598, 74], [1462, 632, 90], [1546, 608, 60],
];

// [x, y] of small water tanks on the far roofs.
const FAR_TANKS: Array<[number, number]> = [[96, 594], [250, 602], [1250, 588], [1420, 586]];

export function FarRooftopsLayer() {
  return (
    <g id="rooftops-far">
      <g fill="#4a2366" opacity="0.75">
        {FAR_BLOCKS.map(([x, y, w]) => (
          <rect key={x} x={x} y={y} width={w} height={722 - y} />
        ))}
        {FAR_TANKS.map(([x, y]) => (
          <g key={x}>
            <rect x={x} y={y} width="20" height="12" />
            <ellipse cx={x + 10} cy={y} rx="10" ry="3" />
          </g>
        ))}
        <path d="M120 606 V578 M112 586 H128 M1430 598 V570 M1422 578 H1438" stroke="#4a2366" strokeWidth="2" />
      </g>
      {/* Coral light on the roof edges facing the sun. */}
      <g fill="none" stroke="#f2a08a" strokeWidth="2" strokeLinecap="round" opacity="0.35">
        {FAR_BLOCKS.map(([x, y, w]) => (
          <path key={x} d={`M${x + 4} ${y} H${x + w} V${y + 30}`} />
        ))}
      </g>
    </g>
  );
}

/** Low mist over the street and the houses' feet: blurred bands, not a flat strip. */
export function MistLayer() {
  return (
    <g id="mist" filter="url(#nk-haze)">
      <rect x="-40" y="690" width="1680" height="110" fill="url(#nk-mist)" />
      <ellipse cx="380" cy="738" rx="420" ry="26" fill="#d9a0b8" opacity="0.16" />
      <ellipse cx="1240" cy="746" rx="460" ry="22" fill="#d9a0b8" opacity="0.14" />
    </g>
  );
}
