import { BULB_COLOURS, JHAROKHAS, LIGHT_STRINGS, WINDOWS, bulbsAlong } from "./townData";

/**
 * The old-city houses either side of the cinema: stacked haveli rooftops
 * with black water tanks and TV antennas (in the shared silhouette), plus
 * windows, jharokha balconies, shop shutters, a clothesline and festival
 * lights strung from the cinema's tower.
 */

const LIT = "#ffcf84";
const UNLIT = "#3b1a4d";
const RIM = "#ffb877";

export function TownLayer() {
  return (
    <g id="town">
      <use href="#nk-town-shape" />
      {/* Water tanks a shade darker than the walls, so they read as objects. */}
      <g fill="#1d0c28">
        <rect x="500" y="540" width="32" height="18" /><rect x="392" y="600" width="26" height="12" />
        <rect x="1056" y="546" width="30" height="18" /><rect x="1180" y="620" width="24" height="14" />
      </g>
      {/* Floor lines on the havelis. */}
      <g fill="#3b1a4d">
        <rect x="474" y="616" width="146" height="3" /><rect x="474" y="668" width="146" height="3" />
        <rect x="976" y="624" width="114" height="3" /><rect x="976" y="676" width="114" height="3" />
        <rect x="372" y="668" width="102" height="3" /><rect x="1090" y="690" width="146" height="3" />
      </g>
      {WINDOWS.map(([x, y, lit]) => (
        <Window key={`${x}-${y}`} x={x} y={y} lit={lit} />
      ))}
      {JHAROKHAS.map(([x, y]) => (
        <Jharokha key={x} x={x} y={y} />
      ))}
      {/* Rolling shop shutters on the ground floors. */}
      <g fill="#3b1a4d">
        <rect x="560" y="688" width="44" height="34" /><rect x="988" y="688" width="50" height="34" />
      </g>
      <g stroke="#2a1238" strokeWidth="1.5">
        <path d="M560 696 H604 M560 704 H604 M560 712 H604 M988 696 H1038 M988 704 H1038 M988 712 H1038" />
      </g>
      {/* Washing on a line across the low roof on the right. */}
      <path d="M1100 616 Q1135 626 1170 618" fill="none" stroke="#1d0c28" strokeWidth="1" />
      <g fill="#7a1630" opacity="0.8">
        <rect x="1110" y="618" width="9" height="12" /><rect x="1132" y="621" width="12" height="9" />
        <rect x="1152" y="620" width="8" height="13" fill="#3f8f8a" />
      </g>
      {/* Rim light on the edges facing the sun (right of the right houses). */}
      <g fill="none" stroke={RIM} strokeLinecap="round">
        <path d="M1094 574 V720" strokeWidth="2.5" opacity="0.8" />
        <path d="M1086 546 V562 M1098 566 H1072" strokeWidth="2" opacity="0.7" />
        <path d="M1236 642 V720 M1240 636 H1210" strokeWidth="2" opacity="0.6" />
        <path d="M484 618 V666 M624 568 V600" strokeWidth="1.5" opacity="0.35" />
      </g>
    </g>
  );
}

function Window({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g>
      {lit && <circle cx={x + 7} cy={y + 10} r="20" fill="url(#nk-lantern-glow)" opacity="0.25" />}
      <rect x={x - 3} y={y - 4} width="20" height="3" fill="#3b1a4d" />
      <rect x={x} y={y} width="14" height="20" rx="1" fill={lit ? LIT : UNLIT} opacity={lit ? 0.9 : 1} />
    </g>
  );
}

/**
 * A jharokha: a small balcony window that juts out on carved brackets, with
 * a flat sloping hood (a chhajja). The hood stays flat; a domed hood would
 * bring back the silhouette this scene is meant to avoid.
 */
function Jharokha({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x} ${y + 10} H${x + 60} L${x + 52} ${y} H${x + 8} Z`} fill="#3b1a4d" />
      <rect x={x + 6} y={y + 10} width="48" height="28" fill="#351744" />
      <rect x={x + 14} y={y + 15} width="12" height="15" fill={LIT} opacity="0.9" />
      <rect x={x + 34} y={y + 15} width="12" height="15" fill={LIT} opacity="0.9" />
      <path d={`M${x + 6} ${y + 31} H${x + 54}`} stroke="#22102f" strokeWidth="2" />
      <path d={`M${x + 10} ${y + 38} H${x + 18} L${x + 14} ${y + 46} Z M${x + 42} ${y + 38} H${x + 50} L${x + 46} ${y + 46} Z`} fill="#351744" />
      <path d={`M${x + 52} ${y} L${x + 60} ${y + 10}`} stroke={RIM} strokeWidth="1.5" opacity="0.6" />
    </g>
  );
}

/** Festival lights strung from the cinema's tower down to the rooftops. */
export function StringLightsLayer() {
  return (
    <g id="string-lights">
      {LIGHT_STRINGS.map((curve) => {
        const [p0, c, p1] = curve;
        return (
          <g key={p0[0]}>
            <path d={`M${p0[0]} ${p0[1]} Q${c[0]} ${c[1]} ${p1[0]} ${p1[1]}`} fill="none" stroke="#1b0b26" strokeWidth="1.2" />
            {bulbsAlong(curve, 14).map(([x, y], i) => (
              <circle key={i} cx={x} cy={y + 2.5} r="2.4" fill={BULB_COLOURS[i % BULB_COLOURS.length]} />
            ))}
          </g>
        );
      })}
    </g>
  );
}
