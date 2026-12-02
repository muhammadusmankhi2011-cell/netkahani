import { JHAROKHAS, LIGHT_STRINGS, MARQUEE_BULBS, WINDOWS, bulbsAlong } from "./townData";

/**
 * The town switching on as dusk turns to night. Drawn above the midnight
 * veil, in the same plane position as the town (HeroArt), and faded in with
 * scroll (ScrollGlow), so as the sky darkens the windows, marquee, billboard
 * and festival lights get brighter instead of disappearing with the rest.
 *
 * No blur filters here on purpose: this plane's opacity changes every
 * scroll frame, and glows built from radial gradients cost nothing to fade.
 */
export function NightLightsLayer({ marqueeBulbs = true }: { marqueeBulbs?: boolean }) {
  return (
    <g id="night-lights">
      {/* Every window lit, each throwing a glow on the wall around it. */}
      <g fill="url(#nk-lantern-glow)" opacity="0.4">
        {WINDOWS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x + 7} cy={y + 10} r="15" />)}
        {JHAROKHAS.map(([x, y]) => <circle key={x} cx={x + 30} cy={y + 24} r="26" />)}
      </g>
      <g fill="#ffd28a" opacity="0.85">
        {WINDOWS.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="14" height="20" rx="1" />)}
      </g>
      {/* Floodlamps wash the painted billboard: a soft glow, not beams
          (hard-edged cones read as shapes once the scene is dark). */}
      <ellipse cx="800" cy="556" rx="150" ry="44" fill="url(#nk-lantern-glow)" opacity="0.3" />
      {/* Marquee: a brighter halo and bulbs at full strength. */}
      <ellipse cx="800" cy="632" rx="190" ry="40" fill="url(#nk-lantern-glow)" opacity="0.22" />
      {/* The cinema's name lit from behind, so it stays readable at night. */}
      <text
        x="800"
        y="632"
        textAnchor="middle"
        fontSize="17"
        fontWeight="600"
        letterSpacing="5"
        fill="#ffe3ac"
        style={{ fontFamily: "var(--font-display)" }}
      >
        KAHANI TALKIES
      </text>
      {/* The story page lights these one by one in HTML (MarqueeBulbs), so
          its baked picture leaves them out. */}
      <g fill="#fff1c9" stroke="#6a4a1a" strokeWidth="0.8">
        {marqueeBulbs && MARQUEE_BULBS.map((x) => (
          <g key={x}>
            <circle cx={x} cy="611.5" r="2.2" />
            <circle cx={x} cy="640.5" r="2.2" />
          </g>
        ))}
      </g>
      {/* Doorway and ticket window pour light onto the pavement. */}
      <circle cx="800" cy="700" r="110" fill="url(#nk-lantern-glow)" opacity="0.5" />
      <circle cx="671" cy="688" r="50" fill="url(#nk-lantern-glow)" opacity="0.45" />
      <ellipse cx="800" cy="752" rx="240" ry="22" fill="url(#nk-lantern-glow)" opacity="0.35" />
      {/* Chai stall bulb and the truck's headlight. */}
      <circle cx="1070" cy="738" r="70" fill="url(#nk-lantern-glow)" opacity="0.55" />
      <circle cx="544" cy="762" r="30" fill="url(#nk-lantern-glow)" opacity="0.6" />
      {/* Festival strings: each bulb gets a small halo. */}
      <g fill="url(#nk-lantern-glow)" opacity="0.5">
        {LIGHT_STRINGS.flatMap((curve) =>
          bulbsAlong(curve, 14).map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y + 2.5} r="5" />),
        )}
      </g>
    </g>
  );
}
