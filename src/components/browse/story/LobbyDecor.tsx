import { Curtain, Valance } from "../picks/PicksStage";

/**
 * The cinema lobby the door opens into, drawn in CSS and one small SVG per
 * piece so it stays sharp at any size: a warm maroon wall with a lit patch
 * behind the cards, wooden panelling under a gold rail, a carpeted floor,
 * and the stage's valance and curtains. Nothing here moves, so it is
 * photographed once (npm run frames); the lanterns are LobbyLanterns.
 */
export function LobbyDecor() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_36%,#7a3a2f_0%,#4d1e2c_38%,#2a1024_70%,#150a1c_100%)]" />
      <div className="nk-jali-texture absolute inset-0 opacity-[0.06] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      {/* The lit patch of wall the cards hang against. */}
      <div className="absolute top-[6%] left-1/2 h-[64%] w-[min(86vw,1100px)] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(247_191_122/0.32),transparent)]" />
      <Panelling />
      <Floor />
      <Valance />
      <Curtain side="left" />
      <Curtain side="right" />
      {/* The lobby ends where the night begins: its floor sinks into midnight. */}
      <div className="absolute inset-x-0 bottom-0 h-[22%] bg-linear-to-b from-transparent to-midnight" />
    </div>
  );
}

/**
 * The three hanging lanterns, drawn by the page rather than photographed into the lobby picture. They
 * hang still: a swaying version cost enough extra work to fail the speed test (PLAN.md, 2026-12-03).
 * The clip hides the cords behind the valance, which is part of the picture and 72px deep on a
 * 1600px-wide room.
 */
export function LobbyLanterns() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 [clip-path:inset(2.8vw_0_0_0)]">
      <Lantern left="17%" drop="13%" />
      <Lantern left="50%" drop="9%" />
      <Lantern left="83%" drop="13%" />
    </div>
  );
}

function Panelling() {
  return (
    <div className="absolute inset-x-0 bottom-[14%] h-[26%] bg-[linear-gradient(to_bottom,rgb(18_7_18/0.55),rgb(10_4_12/0.8))] [mask-image:linear-gradient(to_bottom,transparent,black_14%)]">
      {/* Panel seams, and the gold rail along the top. */}
      <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_calc(9vw-2px),rgb(0_0_0/0.45)_calc(9vw-2px)_9vw)]" />
      <div className="absolute inset-x-0 top-[14%] h-0.5 bg-gold/55" />
    </div>
  );
}

function Floor() {
  return (
    <div className="absolute inset-x-0 bottom-0 h-[16%] bg-[linear-gradient(to_bottom,#34101c,#1a0813)]">
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gold/45" />
      <div className="nk-jali-texture absolute inset-0 opacity-[0.1] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
    </div>
  );
}

/** A flat-topped hanging lantern (no dome): a tapered box of warm light on a cord. */
function Lantern({ left, drop }: { left: string; drop: string }) {
  return (
    <div className="absolute top-0" style={{ left, height: drop }}>
      <div className="absolute inset-y-0 left-0 w-px bg-gold/50" />
      <div className="absolute top-full -left-3.5 h-9 w-7 bg-linear-to-b from-[#ffe9b0] to-[#ff9d3a] [clip-path:polygon(16%_0,84%_0,100%_100%,0_100%)]" />
      {/* A short warm spill under the lantern, with a hard edge: light from a source, not a floating orb. */}
      <div className="absolute top-full -left-9 mt-7 h-24 w-[4.5rem] bg-linear-to-b from-[#ffd27a]/40 to-transparent [clip-path:polygon(32%_0,68%_0,100%_100%,0_100%)]" />
    </div>
  );
}
