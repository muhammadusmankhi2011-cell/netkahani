/**
 * Depth helpers for the dusk scene: a hazy tree line behind the hall's
 * flanks, and low mist lying between the hall and the foreground. Both are
 * paler than the planes in front of them, which is what makes the eye read
 * distance (atmospheric perspective).
 */

// [cx, cy, r] crowns of the far tree line, left and right of the hall.
const FAR_CROWNS: Array<[number, number, number]> = [
  [40, 676, 40], [96, 664, 46], [168, 672, 38], [232, 660, 44], [300, 668, 40], [372, 676, 36], [430, 684, 30],
  [1170, 684, 30], [1226, 670, 40], [1290, 662, 46], [1362, 672, 40], [1430, 660, 48], [1508, 670, 42], [1570, 664, 44],
];

export function BackTreesLayer() {
  return (
    <g id="trees-far">
      <g fill="#4a2366" opacity="0.75">
        {FAR_CROWNS.map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} />
        ))}
        <rect x="0" y="672" width="470" height="50" />
        <rect x="1140" y="672" width="460" height="50" />
      </g>
      {/* Coral light on the sun side of the far crowns. */}
      <g fill="none" stroke="#f2a08a" strokeWidth="2" strokeLinecap="round" opacity="0.35">
        {FAR_CROWNS.map(([cx, cy, r]) => (
          <path key={cx} d={`M${cx + r * 0.2} ${cy - r * 0.98} A${r} ${r} 0 0 1 ${cx + r * 0.95} ${cy - r * 0.3}`} />
        ))}
      </g>
    </g>
  );
}

/** Low mist over the pool and the hall's base: blurred bands, not a flat strip. */
export function MistLayer() {
  return (
    <g id="mist" filter="url(#nk-haze)">
      <rect x="-40" y="690" width="1680" height="110" fill="url(#nk-mist)" />
      <ellipse cx="380" cy="738" rx="420" ry="26" fill="#d9a0b8" opacity="0.16" />
      <ellipse cx="1240" cy="746" rx="460" ry="22" fill="#d9a0b8" opacity="0.14" />
    </g>
  );
}
