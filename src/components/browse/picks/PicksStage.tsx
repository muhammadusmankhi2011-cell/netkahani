/**
 * The stage behind Tonight's picks, so the cards stand somewhere instead of
 * floating over an empty dark box: maroon velvet curtains drawn back to
 * both sides and tied with rope, a scalloped valance across the top, a
 * wooden stage floor with a row of footlights along its front edge.
 * Decoration only, server-rendered, no motion.
 */
export function PicksStage() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <Valance />
      <Curtain side="left" />
      <Curtain side="right" />
      {/* Stage floor: dark boards lit warmly from the front, under the cards. */}
      <div className="absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(180deg,transparent,rgb(58_24_20/0.55)_22%,rgb(28_12_16/0.9))] [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
        <div className="absolute inset-x-0 top-[22%] h-px bg-[#f7bf7a]/25" />
      </div>
      <Footlights />
    </div>
  );
}

export function Valance() {
  // One scallop as a 50x72 tile, repeated across the width (a pattern, so
  // the beads stay round at any width).
  return (
    <svg className="absolute inset-x-0 top-0 h-[72px] w-full" focusable="false">
      <defs>
        <linearGradient id="nk-pk-velvet-h" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d0f22" />
          <stop offset="1" stopColor="#7a1630" />
        </linearGradient>
        <pattern id="nk-pk-scallop" width="50" height="72" patternUnits="userSpaceOnUse">
          <path d="M0 0 H50 V30 Q25 62 0 30 Z" fill="url(#nk-pk-velvet-h)" />
          <path d="M0 30 Q25 62 50 30" fill="none" stroke="#c9954a" strokeWidth="2" opacity="0.7" />
          <circle cx="25" cy="54" r="3" fill="#e0a94f" opacity="0.85" />
        </pattern>
      </defs>
      <rect width="100%" height="72" fill="url(#nk-pk-scallop)" />
    </svg>
  );
}

export function Curtain({ side }: { side: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 220 700"
      preserveAspectRatio="none"
      className={`absolute top-0 h-full w-[clamp(36px,11vw,200px)] ${side === "left" ? "left-0" : "right-0 -scale-x-100"}`}
      focusable="false"
    >
      <defs>
        <linearGradient id={`nk-pk-fold-${side}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a0816" />
          <stop offset="0.2" stopColor="#7a1630" />
          <stop offset="0.35" stopColor="#4a0f24" />
          <stop offset="0.55" stopColor="#8a1d3a" />
          <stop offset="0.7" stopColor="#4a0f24" />
          <stop offset="0.88" stopColor="#6e1530" />
          <stop offset="1" stopColor="#2a0816" />
        </linearGradient>
      </defs>
      {/* The drape: full at the top, gathered at the tie-back, flaring out at the floor. */}
      <path d="M0 0 H200 C170 160 120 300 90 380 C130 470 150 600 170 700 H0 Z" fill={`url(#nk-pk-fold-${side})`} />
      {/* Its shadow edge, so it reads as cloth with depth. */}
      <path d="M200 0 C170 160 120 300 90 380 C130 470 150 600 170 700" fill="none" stroke="#14040c" strokeWidth="6" opacity="0.6" />
      {/* Rope tie-back with a tassel. */}
      <path d="M0 372 C40 392 74 392 98 382" fill="none" stroke="#c9954a" strokeWidth="5" strokeLinecap="round" />
      <circle cx="98" cy="384" r="7" fill="#e0a94f" />
      <path d="M93 390 L90 422 H106 L103 390 Z" fill="#c9954a" />
    </svg>
  );
}

function Footlights() {
  return (
    <div className="absolute inset-x-[12%] bottom-[8%] flex justify-between">
      {Array.from({ length: 11 }, (_, i) => (
        <span key={i} className="relative block size-2 rounded-full bg-[#ffd28a]">
          <span className="absolute -inset-4 rounded-full bg-[radial-gradient(closest-side,rgb(255_210_138/0.35),transparent)]" />
        </span>
      ))}
    </div>
  );
}
