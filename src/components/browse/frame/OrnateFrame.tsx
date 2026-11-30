/**
 * The ornate card frame, inspired by truck-art borders: a gold edge, a band
 * of gold beads (the "jali" dots), a fine inner line, a phool (diamond and
 * teardrops) in each corner, a small arch crest on top and diamonds at the
 * side midpoints.
 *
 * Drawn once as an SVG <symbol> (FrameSprite, rendered by the browse layout)
 * and stamped onto cards with <use>, so 40 cards don't each carry the full
 * drawing. ViewBox 200x300 matches the cards' 2:3 shape, so it scales evenly.
 */
export function FrameSprite() {
  return (
    <svg aria-hidden="true" focusable="false" className="absolute size-0 overflow-hidden">
      <defs>
        {/* Bevel: the edge is lit from the top left (pale gold) and falls
            into bronze at the bottom right, so it reads as raised metal. */}
        <linearGradient id="nk-gold-bevel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f8e2a0" />
          <stop offset="0.5" stopColor="#e6b450" />
          <stop offset="1" stopColor="#8a5a1c" />
        </linearGradient>
        <g id="nk-frame-corner">
          <path d="M14 4 L24 14 L14 24 L4 14 Z" fill="#e6b450" />
          <path d="M14 9.5 L18.5 14 L14 18.5 L9.5 14 Z" fill="#7a1630" />
          <path d="M25 14 C33 9.5 41 10 48 14 C41 18 33 18.5 25 14 Z" fill="#f3d58a" opacity="0.9" />
          <path d="M14 25 C9.5 33 10 41 14 48 C18 41 18.5 33 14 25 Z" fill="#f3d58a" opacity="0.9" />
          <circle cx="52" cy="14" r="1.6" fill="#e6b450" />
          <circle cx="14" cy="52" r="1.6" fill="#e6b450" />
        </g>
        <symbol id="nk-frame" viewBox="0 0 200 300" overflow="visible">
          {/* Outer gold edge, the bead band, the fine inner line. */}
          <rect x="1.2" y="1.2" width="197.6" height="297.6" rx="12" fill="none" stroke="url(#nk-gold-bevel)" strokeWidth="2.4" />
          {/* The bevel's shadow side: a dark line just inside the edge. */}
          <rect x="2.8" y="2.8" width="194.4" height="294.4" rx="10.5" fill="none" stroke="#2a1606" strokeWidth="0.8" opacity="0.7" />
          <rect
            x="5.5" y="5.5" width="189" height="289" rx="9"
            fill="none" stroke="#f3d58a" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0.01 5.2"
          />
          <rect x="10" y="10" width="180" height="280" rx="6" fill="none" stroke="#e6b450" strokeWidth="0.8" opacity="0.7" />
          {/* Corners: one drawing, mirrored into all four. */}
          <use href="#nk-frame-corner" />
          <use href="#nk-frame-corner" transform="translate(200 0) scale(-1 1)" />
          <use href="#nk-frame-corner" transform="translate(0 300) scale(1 -1)" />
          <use href="#nk-frame-corner" transform="translate(200 300) scale(-1 -1)" />
          {/* Arch crest on top, diamonds at the side midpoints. */}
          <path d="M82 1.5 H118 L111 10 Q100 18 89 10 Z" fill="#7a1630" stroke="#e6b450" strokeWidth="1.2" />
          <circle cx="100" cy="8" r="2" fill="#f3d58a" />
          <path d="M5.5 142 L11 150 L5.5 158 L0 150 Z" fill="#e6b450" />
          <path d="M194.5 142 L200 150 L194.5 158 L189 150 Z" fill="#e6b450" />
        </symbol>
      </defs>
    </svg>
  );
}

/** Stamps the frame over a 2:3 card. Purely decorative. */
export function OrnateFrame({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 200 300" className={`pointer-events-none absolute inset-0 size-full overflow-visible ${className}`}>
      <use href="#nk-frame" width="200" height="300" />
    </svg>
  );
}
