import { MARQUEE_BULBS } from "./townData";

/**
 * The centre of the scene: an old single-screen cinema ("talkies") at dusk.
 * Flat deco facade, a hand-painted billboard, a bulb-lit marquee with an
 * invented name, a glowing ticket window, poster cases and glass doors.
 * Everything is flat-topped on purpose: no domes, no pointed arches, so the
 * building can only be read as a cinema.
 *
 * The silhouette comes from `nk-town-shape` (HeroDefs); this file draws the
 * detail on top of it.
 */

const RIM = "#ffb877"; // last light of the low sun, on edges facing it (right)
const TRIM = "#1b0b26"; // dark frames around signs, doors and cases

// [x, inner colour] for the three lit poster cases on the ground floor.
const POSTER_CASES: Array<[number, string]> = [[706, "#c2456a"], [856, "#e0884a"], [912, "#3f8f8a"]];

export function CinemaHallLayer() {
  return (
    <g id="cinema">
      {/* Deco pilasters at both ends and fins on the tower. */}
      <g fill="#3b1a4d">
        <rect x="620" y="520" width="9" height="202" />
        <rect x="971" y="520" width="9" height="202" />
        <rect x="752" y="468" width="6" height="42" />
        <rect x="797" y="468" width="6" height="42" />
        <rect x="842" y="468" width="6" height="42" />
      </g>
      <Billboard />
      <Marquee />
      {/* Canopy over the entrance, lit from underneath. */}
      <rect x="616" y="644" width="368" height="7" fill={TRIM} />
      <rect x="616" y="651" width="368" height="2" fill="#ffd28a" opacity="0.4" />
      <TicketWindow />
      {POSTER_CASES.map(([x, colour]) => (
        <PosterCase key={x} x={x} colour={colour} />
      ))}
      <Doors />
      {/* Rim light on the sun-facing edges lifts the hall off the sky. */}
      <g fill="none" stroke={RIM} strokeLinecap="round">
        <path d="M980 522 V720" strokeWidth="2.5" opacity="0.7" />
        <path d="M872 464 V512 M852 452 V462" strokeWidth="2" opacity="0.6" />
        <path d="M800 450 H852 M900 512 H990" strokeWidth="1.5" opacity="0.5" />
      </g>
    </g>
  );
}

/** Hand-painted film billboard: abstract figures, no real film or actor. */
function Billboard() {
  return (
    <g id="billboard">
      <rect x="660" y="522" width="280" height="82" rx="3" fill={TRIM} />
      <rect x="666" y="527" width="268" height="72" fill="url(#nk-billboard)" />
      {/* A painted moon above the couple (kept clear of their heads, which
          inside a disc read as a face), and painted stars. */}
      <circle cx="916" cy="545" r="13" fill="#ffd98a" opacity="0.9" />
      <g fill="#fff1c9" opacity="0.8">
        <circle cx="682" cy="538" r="1.5" /><circle cx="760" cy="534" r="1.2" /><circle cx="924" cy="536" r="1.4" />
      </g>
      {/* The hero in profile, big on the left, as painted billboards do. */}
      <g fill="#2a0f2e">
        <ellipse cx="712" cy="556" rx="15" ry="18" />
        <path d="M682 599 Q684 576 712 572 Q740 576 744 599 Z" />
        <path d="M697 548 Q700 532 716 534 Q730 536 728 550 Q718 540 697 548 Z" />
      </g>
      {/* The couple on the right, small against the moon. */}
      <g fill="#2a0f2e">
        <circle cx="880" cy="575" r="6" /><path d="M869 599 Q871 583 880 582 Q889 583 891 599 Z" />
        <circle cx="895" cy="578" r="5.5" /><path d="M885 599 Q887 586 895 585 Q903 586 905 599 Z" />
      </g>
      {/* The film's title, painted as brush strokes rather than real words. */}
      <g transform="rotate(-6 812 562)">
        <rect x="770" y="548" width="84" height="12" rx="6" fill="#ffe08a" />
        <rect x="782" y="566" width="60" height="8" rx="4" fill="#9fe0c8" opacity="0.9" />
      </g>
      {/* Three small floodlamps on arms over the board. */}
      <g fill={TRIM}>
        {[720, 800, 880].map((x) => (
          <path key={x} d={`M${x - 5} 516 H${x + 5} L${x + 3} 522 H${x - 3} Z`} />
        ))}
      </g>
    </g>
  );
}

/** The marquee: an invented cinema name ringed with warm bulbs. */
function Marquee() {
  return (
    <g id="marquee">
      <rect x="628" y="608" width="344" height="36" rx="5" fill={TRIM} stroke="#6a2a4a" strokeWidth="1.5" />
      <rect x="636" y="615" width="328" height="22" rx="2" fill="#2c0f2a" />
      <text
        x="800"
        y="632"
        textAnchor="middle"
        fontSize="17"
        fontWeight="600"
        letterSpacing="5"
        fill="#ffd98a"
        style={{ fontFamily: "var(--font-display)" }}
      >
        KAHANI TALKIES
      </text>
      {/* Bulbs: a dark brass rim under a warm glass dot. */}
      <g fill="#ffe3ac" stroke="#6a4a1a" strokeWidth="0.8">
        {MARQUEE_BULBS.map((x) => (
          <g key={x}>
            <circle cx={x} cy="611.5" r="2" />
            <circle cx={x} cy="640.5" r="2" />
          </g>
        ))}
      </g>
    </g>
  );
}

/** Ticket window: warm light behind a grille, a small maroon sign above. */
function TicketWindow() {
  return (
    <g id="ticket-window">
      <circle cx="671" cy="688" r="40" fill="url(#nk-lantern-glow)" opacity="0.4" />
      <rect x="652" y="660" width="38" height="7" rx="1" fill="#7a1630" />
      <rect x="646" y="670" width="50" height="34" fill={TRIM} />
      <rect x="650" y="674" width="42" height="26" fill="#ffcf84" opacity="0.9" />
      <path d="M656 674 V700 M662 674 V700 M668 674 V700 M674 674 V700 M680 674 V700 M686 674 V700" stroke="#5a2a1e" strokeWidth="1.2" />
      <rect x="644" y="702" width="54" height="4" fill="#3b1a4d" />
    </g>
  );
}

function PosterCase({ x, colour }: { x: number; colour: string }) {
  return (
    <g>
      <rect x={x} y="664" width="38" height="52" fill={TRIM} />
      <rect x={x + 3} y="667" width="32" height="46" fill={colour} opacity="0.85" />
      <circle cx={x + 19} cy="684" r="6" fill="#2a0f2e" />
      <path d={`M${x + 9} 713 Q${x + 10} 694 ${x + 19} 692 Q${x + 28} 694 ${x + 29} 713 Z`} fill="#2a0f2e" />
      {/* The case's own strip light along the top. */}
      <rect x={x + 3} y="667" width="32" height="3" fill="#fff1c9" opacity="0.7" />
    </g>
  );
}

/** Three flat-topped glass doors: the warmest light in the scene. */
function Doors() {
  const doors = [758, 788, 818];
  return (
    <g id="doors">
      <circle cx="800" cy="694" r="96" fill="url(#nk-lantern-glow)" opacity="0.4" />
      <rect x="752" y="660" width="98" height="62" fill={TRIM} />
      <g filter="url(#nk-bloom)">
        {doors.map((x) => (
          <rect key={x} x={x} y="666" width="26" height="56" fill="#ffd28a" opacity="0.95" />
        ))}
      </g>
      <g stroke={TRIM} strokeWidth="1.5">
        {doors.map((x) => (
          <path key={x} d={`M${x + 13} 666 V722 M${x} 690 H${x + 26}`} />
        ))}
      </g>
      <rect x="740" y="718" width="120" height="4" fill="#3b1a4d" />
      <ellipse cx="800" cy="738" rx="130" ry="9" fill="#ffd28a" opacity="0.24" />
    </g>
  );
}
