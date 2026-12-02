import { seeded } from "./seeded";
import type { MoodId } from "@/lib/art";

/**
 * Small drawn accents that sit on a graded photograph and say which genre
 * you are in: a painted truck, a string of lamps, kites on their strings,
 * rain, cedars, a projector's beam. They are deliberately few and quiet (the
 * photograph does the work), all still pictures with soft gradients and
 * irregular edges, no blur filters. Decoration only: aria-hidden, no pointer.
 */
export function Accent({ mood, wordsAtTop = false }: { mood: MoodId; wordsAtTop?: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {mood === "ember" && <Truck />}
      {mood === "dawn" && <Cedars />}
      {mood === "chai" && <LampString lower={wordsAtTop} />}
      {mood === "kite" && <Kites rightOnly={wordsAtTop} />}
      {mood === "neon" && <Rain />}
      {mood === "film" && <Beam />}
      {mood === "dusk" && <LowSun />}
    </div>
  );
}

/** A painted truck at the foot of the picture, its headlight throwing warm light up the road. */
function Truck() {
  return (
    <svg viewBox="0 0 400 150" className="absolute right-[4%] bottom-[10%] h-[22%] min-h-16 w-auto opacity-90" focusable="false">
      <defs>
        <radialGradient id="acc-truck-light" cx="0" cy="0.5" r="1">
          <stop offset="0" stopColor="#ffe3ac" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M0 62 L-170 30 L-170 100 Z" transform="translate(40 0)" fill="url(#acc-truck-light)" opacity="0.55" />
      {/* Cargo box with painted bunting along its top, then the cab. */}
      <path d="M96 40 H370 Q380 40 380 50 V112 H96 Z" fill="#1a0b26" />
      <path d="M104 46 q9 12 18 0 q9 12 18 0 q9 12 18 0 q9 12 18 0 q9 12 18 0 q9 12 18 0 q9 12 18 0 q9 12 18 0 q9 12 18 0 q9 12 18 0 q9 12 18 0 q9 12 18 0 q9 12 18 0 q9 12 18 0" fill="none" stroke="#e6b450" strokeWidth="2" opacity="0.8" />
      <path d="M108 62 H366 M108 98 H366" stroke="#7a1630" strokeWidth="5" />
      <circle cx="160" cy="80" r="13" fill="#7a1630" /><circle cx="160" cy="80" r="6" fill="#f3d58a" />
      <circle cx="238" cy="80" r="13" fill="#3f8f8a" /><circle cx="238" cy="80" r="6" fill="#f3d58a" />
      <circle cx="316" cy="80" r="13" fill="#7a1630" /><circle cx="316" cy="80" r="6" fill="#f3d58a" />
      <path d="M40 112 V66 Q40 58 48 56 L82 52 Q92 50 94 60 L96 112 Z" fill="#241034" />
      <path d="M52 62 L82 59 L83 80 H52 Z" fill="#e6b450" opacity="0.55" />
      <circle cx="38" cy="98" r="5" fill="#fff1c9" />
      <circle cx="72" cy="116" r="17" fill="#0b0610" /><circle cx="72" cy="116" r="7" fill="#3a2a4a" />
      <circle cx="216" cy="116" r="17" fill="#0b0610" /><circle cx="216" cy="116" r="7" fill="#3a2a4a" />
      <circle cx="336" cy="116" r="17" fill="#0b0610" /><circle cx="336" cy="116" r="7" fill="#3a2a4a" />
    </svg>
  );
}

/** A stand of cedars along the foot of the picture: drooping tiers with ragged edges, none alike. */
function Cedars() {
  const rand = seeded(88);
  const trees = Array.from({ length: 9 }, (_, i) => {
    const x = i < 4 ? 20 + i * 38 + rand() * 20 : 760 + (i - 4) * 44 + rand() * 24;
    const height = 120 + rand() * 120;
    const tiers = 7 + Math.floor(rand() * 4);
    let d = "";
    for (let t = 0; t < tiers; t++) {
      const y = 300 - height + (t * height) / tiers;
      const w = 8 + (t * (26 + rand() * 12)) / tiers + t * 2;
      const sag = 6 + rand() * 6;
      d += `M${x - w} ${y + sag + 10} Q${x - w * 0.4} ${y + rand() * 4} ${x} ${y - 8} Q${x + w * 0.45} ${y + rand() * 4} ${x + w} ${y + sag + 10} `;
    }
    return { x, d, trunk: 300 - height };
  });
  return (
    <svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[55%] w-full opacity-90" focusable="false">
      <defs>
        <linearGradient id="acc-cedar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a2a4a" />
          <stop offset="1" stopColor="#070b1a" />
        </linearGradient>
      </defs>
      {trees.map((t) => (
        <g key={t.x}>
          <path d={t.d} fill="none" stroke="url(#acc-cedar)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M${t.x} ${t.trunk} V310`} stroke="#070b1a" strokeWidth="5" />
        </g>
      ))}
    </svg>
  );
}

/** A string of lamps strung across the top: a slack line and a warm lamp at every post. */
function LampString({ lower }: { lower: boolean }) {
  return (
    <svg viewBox="0 0 1000 120" preserveAspectRatio="none" className={`absolute inset-x-0 h-[16%] w-full ${lower ? "top-[27%]" : "top-[17%] h-[18%]"}`} focusable="false">
      <defs>
        <radialGradient id="acc-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M-10 18 Q250 70 500 34 T1010 26" fill="none" stroke="#1b0b26" strokeWidth="2" />
      {Array.from({ length: 11 }, (_, i) => {
        const x = 30 + i * 94;
        const y = 26 + Math.sin(i * 0.9) * 14 + (i % 2) * 6;
        return (
          <g key={i}>
            <circle cx={x} cy={y + 10} r="22" fill="url(#acc-lamp)" />
            <path d={`M${x - 4} ${y} h8 l3 12 h-14 z`} fill="#ffe3ac" />
          </g>
        );
      })}
    </svg>
  );
}

/** Kites on the wind, each a different colour, with a tail of bows and a string running to the ground. */
function Kites({ rightOnly }: { rightOnly: boolean }) {
  const kites = [
    { x: 14, y: 22, s: 34, c: "#e6455f", r: -12 },
    { x: 30, y: 42, s: 26, c: "#3f8f8a", r: 8 },
    { x: 66, y: 18, s: 38, c: "#f2b84a", r: 14 },
    { x: 84, y: 40, s: 28, c: "#8a5ac8", r: -6 },
  ];
  // With words at the top left, only the right-hand kites fly.
  const flying = rightOnly ? kites.filter((k) => k.x > 55) : kites;
  return (
    <>
      {flying.map((k) => (
        <svg key={k.x} viewBox="-60 -60 120 320" className="absolute h-[42%] w-auto opacity-95" style={{ left: `${k.x}%`, top: `${k.y - 20}%`, transform: `rotate(${k.r}deg)` }} focusable="false">
          <path d={`M0 ${-k.s} C${k.s * 0.55} ${-k.s * 0.4} ${k.s * 0.5} ${k.s * 0.2} 0 ${k.s * 1.05} C${-k.s * 0.5} ${k.s * 0.2} ${-k.s * 0.55} ${-k.s * 0.4} 0 ${-k.s} Z`} fill={k.c} />
          <path d={`M0 ${-k.s} V${k.s * 1.05} M${-k.s * 0.5} ${-k.s * 0.05} H${k.s * 0.5}`} stroke="#1b0b26" strokeWidth="1.4" opacity="0.55" />
          <path d={`M0 ${k.s * 1.05} q12 18 0 36 q-12 18 0 36 q12 18 0 36`} fill="none" stroke={k.c} strokeWidth="2" />
          {[1, 2, 3].map((n) => (
            <path key={n} d={`M-7 ${k.s * 1.05 + n * 32} l14 8 v-8 l-14 8 z`} fill={k.c} opacity="0.9" />
          ))}
        </svg>
      ))}
    </>
  );
}

/** Rain slanting through the picture, and a pink and a cyan neon line reflected on the wet ground. */
function Rain() {
  return (
    <>
      <div className="absolute inset-0 bg-[repeating-linear-gradient(104deg,transparent_0_17px,rgb(190_225_255/0.16)_17px_18px,transparent_18px_41px)] [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_75%,transparent)]" />
      <div className="absolute inset-x-[6%] bottom-[16%] h-px bg-linear-to-r from-transparent via-[#ff4fa8] to-transparent opacity-80" />
      <div className="absolute inset-x-[30%] bottom-[12%] h-px bg-linear-to-r from-transparent via-[#4fe3ff] to-transparent opacity-70" />
      <div className="absolute inset-x-0 bottom-0 h-[18%] bg-linear-to-t from-[#7a1a6a]/35 to-transparent" />
    </>
  );
}

/** A projector's beam from the top corner, dust turning in it, and film sprocket holes down the edge. */
function Beam() {
  const rand = seeded(31);
  return (
    <>
      <div className="absolute -top-[10%] -left-[8%] h-[130%] w-[70%] bg-linear-to-br from-[#fff1c9]/35 via-[#f7bf7a]/12 to-transparent [clip-path:polygon(0_0,18%_0,100%_100%,60%_100%)]" />
      {Array.from({ length: 16 }, (_, i) => (
        <span key={i} className="absolute size-[3px] rounded-full bg-[#fff1c9]/70" style={{ left: `${8 + rand() * 40}%`, top: `${6 + rand() * 70}%`, opacity: 0.3 + rand() * 0.6 }} />
      ))}
      <div className="absolute inset-y-0 right-3 w-3 bg-[repeating-linear-gradient(to_bottom,transparent_0_14px,rgb(244_239_230/0.32)_14px_26px,transparent_26px_40px)]" />
    </>
  );
}

/** The brand dusk's low sun, glowing at the foot of the picture. */
function LowSun() {
  return <div className="absolute -right-[5%] -bottom-[40%] aspect-square w-[60%] bg-[radial-gradient(closest-side,rgb(255_227_172/0.55),rgb(247_191_122/0.2)_55%,transparent)]" />;
}
