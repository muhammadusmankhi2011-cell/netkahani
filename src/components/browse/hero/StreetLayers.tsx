/**
 * Street level: the wet road that reflects the cinema, a chai stall and a
 * painted truck. Both are drawn at one spot and placed by HeroArt. Same plane as the town, so
 * reflections and parked things stay put under the buildings while the
 * planes move.
 */

const TRIM = "#1b0b26";

// Reflections of lights on the wet road: [x, width, length, opacity].
// Narrow and long, because wet asphalt smears a light into a vertical streak.
const STREAKS: Array<[number, number, number, number]> = [
  [640, 4, 70, 0.6], [664, 30, 80, 0.7], [700, 4, 90, 0.5], [734, 4, 76, 0.6], [770, 62, 130, 0.75],
  [866, 4, 84, 0.5], [900, 4, 96, 0.6], [930, 4, 70, 0.5], [960, 4, 80, 0.6], [1062, 16, 56, 0.5], [536, 8, 40, 0.4],
];

export function StreetLayer() {
  return (
    <g id="street">
      {/* Local clip: kept in this plane's own SVG so it always resolves. */}
      <defs>
        <clipPath id="nk-below-kerb">
          <rect x="0" y="730" width="1600" height="400" />
        </clipPath>
      </defs>
      {/* Kerb with a line of warm light along its edge. */}
      <rect x="0" y="722" width="1600" height="8" fill="#20102e" />
      <rect x="0" y="722" width="1600" height="2" fill="#ffcf84" opacity="0.28" />
      <rect x="0" y="730" width="1600" height="170" fill="url(#nk-street)" />
      {/* The town mirrored in the wet road, soft and faint. The mirror line
          is the buildings' base (y 722), so translate by twice that. */}
      <g clipPath="url(#nk-below-kerb)">
        <g transform="translate(0 1444) scale(1 -1)" opacity="0.3" filter="url(#nk-soft)">
          <use href="#nk-town-shape" />
        </g>
      </g>
      <g filter="url(#nk-soft)">
        {STREAKS.map(([x, w, h, o]) => (
          <rect key={x} x={x} y="734" width={w} height={h} fill="url(#nk-streak)" opacity={o} />
        ))}
      </g>
      {/* Puddle glints. */}
      <g stroke="#ffcf84" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round">
        <path d="M600 800 H690 M820 812 H930 M560 846 H640 M1000 830 H1080" />
      </g>
      <rect x="0" y="730" width="1600" height="170" fill="url(#nk-fade-bottom)" opacity="0.7" />
      {/* Midnight below the frame: this plane sinks on scroll, so it must
          never reveal an edge under the street. */}
      <rect x="0" y="899" width="1600" height="250" fill="#0b1020" />
    </g>
  );
}

/** A roadside chai stall: tin roof, one bare bulb, a kettle on the boil. */
export function ChaiStallLayer() {
  return (
    <g id="chai-stall">
      <circle cx="470" cy="740" r="84" fill="url(#nk-lantern-glow)" opacity="0.5" />
      <rect x="402" y="724" width="4" height="52" fill={TRIM} />
      <rect x="538" y="724" width="4" height="52" fill={TRIM} />
      <path d="M388 712 H556 L548 725 H396 Z" fill="#3b1a4d" />
      <path d="M388 712 H556" stroke="#ffb877" strokeWidth="1.5" opacity="0.5" />
      <rect x="440" y="699" width="60" height="13" rx="1" fill="#7a1630" />
      <text
        x="470"
        y="709"
        textAnchor="middle"
        fontSize="9"
        fontWeight="600"
        letterSpacing="2"
        fill="#ffd98a"
        style={{ fontFamily: "var(--font-display)" }}
      >
        CHAI
      </text>
      <path d="M470 725 V731" stroke={TRIM} strokeWidth="1" />
      <circle cx="470" cy="735" r="4" fill="#ffe3ac" filter="url(#nk-bloom)" />
      {/* Kettle with a curl of steam, and a row of small glasses. */}
      <ellipse cx="444" cy="738" rx="9" ry="7" fill={TRIM} />
      <path d="M452 736 L460 731 M437 733 Q444 724 451 733" fill="none" stroke={TRIM} strokeWidth="2" />
      <path d="M444 726 Q440 718 445 712 M449 727 Q453 720 449 714" fill="none" stroke="#f3e3d0" strokeWidth="1.5" opacity="0.35" />
      <g fill="#ffcf84" opacity="0.75">
        <rect x="488" y="738" width="4" height="6" /><rect x="496" y="738" width="4" height="6" />
        <rect x="504" y="738" width="4" height="6" /><rect x="512" y="738" width="4" height="6" />
      </g>
      {/* Counter with a painted maroon band, and a bench in front. */}
      <rect x="410" y="744" width="124" height="30" fill="#2a1238" />
      <rect x="410" y="748" width="124" height="6" fill="#7a1630" />
      <g fill="#e0884a" opacity="0.8">
        {[422, 446, 470, 494, 518].map((x) => (
          <path key={x} d={`M${x} 757 L${x + 4} 761 L${x} 765 L${x - 4} 761 Z`} />
        ))}
      </g>
      <rect x="404" y="778" width="64" height="4" fill={TRIM} />
      <path d="M410 782 V792 M462 782 V792" stroke={TRIM} strokeWidth="3" />
    </g>
  );
}

/**
 * A painted goods truck in the South Asian truck-art style (original design,
 * no brand): a tall flat crown ("taj") over the cab, painted side panels,
 * a flower medallion and chain fringe on the bumper. Drawn facing left;
 * HeroArt mirrors it.
 */
export function TruckLayer() {
  const fringe = Array.from({ length: 11 }, (_, i) => 1008 + i * 6);
  return (
    <g id="truck">
      <ellipse cx="1130" cy="792" rx="132" ry="6" fill="#0b1020" opacity="0.5" />
      {/* Cargo body and its painted panels. */}
      <rect x="1072" y="686" width="182" height="4" fill="#5a2a1e" />
      <rect x="1072" y="690" width="182" height="86" rx="3" fill="#2c1446" />
      <rect x="1072" y="690" width="182" height="10" fill="#7a1630" />
      <rect x="1080" y="706" width="166" height="44" fill="#3a1b5a" />
      <rect x="1072" y="756" width="182" height="10" fill="#e0884a" opacity="0.85" />
      <path
        d={`M1072 766 ${Array.from({ length: 13 }, (_, i) => `L${1079 + i * 14} 758 L${1086 + i * 14} 766`).join(" ")}`}
        fill="#2c1446"
      />
      <g fill="#3f9f94" opacity="0.85">
        <ellipse cx="1104" cy="728" rx="10" ry="16" /><ellipse cx="1222" cy="728" rx="10" ry="16" />
      </g>
      <g fill="#f7bf7a">
        <circle cx="1104" cy="724" r="4" /><circle cx="1222" cy="724" r="4" />
      </g>
      <g fill="#c2456a">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <circle key={a} cx={1163 + 11 * Math.cos((a * Math.PI) / 180)} cy={728 + 11 * Math.sin((a * Math.PI) / 180)} r="5" />
        ))}
      </g>
      <circle cx="1163" cy="728" r="9" fill="#f7bf7a" />
      <circle cx="1163" cy="728" r="4" fill="#2a0f2e" />
      {/* Cab, windscreen catching the dusk, and the taj above it. */}
      <path d="M1010 776 V728 Q1012 716 1024 714 H1072 V776 Z" fill="#3a1b5a" />
      <path d="M1018 724 H1050 V742 H1014 Z" fill="#ffcf84" opacity="0.35" />
      <rect x="1054" y="724" width="14" height="30" fill="none" stroke={TRIM} strokeWidth="1.5" />
      <path d="M1012 716 L1014 682 H1070 L1072 716 Z" fill="#7a1630" />
      <path d="M1016 690 H1068 M1015 700 H1069" stroke="#e0884a" strokeWidth="2" opacity="0.8" />
      <path d={`M1014 682 ${Array.from({ length: 7 }, (_, i) => `Q${1018 + i * 8} 676 ${1022 + i * 8} 682`).join(" ")}`} fill="#e0884a" />
      <g fill="#ffe3ac">
        <circle cx="1028" cy="708" r="1.5" /><circle cx="1042" cy="708" r="1.5" /><circle cx="1056" cy="708" r="1.5" />
      </g>
      {/* Bumper, chain fringe, headlight, wheels. */}
      <rect x="1004" y="772" width="70" height="6" fill={TRIM} />
      <g fill="#e0884a">
        {fringe.map((x) => <circle key={x} cx={x} cy="782" r="1.2" />)}
      </g>
      <circle cx="1010" cy="762" r="4" fill="#ffe3ac" />
      <circle cx="1010" cy="762" r="18" fill="url(#nk-lantern-glow)" opacity="0.5" />
      {[1040, 1206].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="780" r="15" fill="#12091c" />
          <circle cx={cx} cy="780" r="5" fill="#e0884a" opacity="0.8" />
        </g>
      ))}
      <path d="M1072 686 H1254" stroke="#ffb877" strokeWidth="1.5" opacity="0.55" />
    </g>
  );
}
