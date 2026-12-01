import type { ReactNode } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/layout/BrandMark";
import { GENRES } from "@/lib/genres";
import { seeded } from "../scene/scene-kit";

// Stars for the closing sky, from a seed so server and browser agree.
const next = seeded(2611);
const STARS = Array.from({ length: 70 }, () => [Math.round(next() * 1600), Math.round(next() * 380), 0.6 + next() * 1.4] as const);

/**
 * The end of the journey: night over the town again, quieter than the hero.
 * A full moon, a few lit windows on the rooftops, the brand mark, every
 * mood as a chip (one tap to a genre), and two lines about NetKahani.
 * `children` takes a last shelf ("Because you liked …") above the moods.
 */
export function ClosingChapter({ children }: { children?: ReactNode }) {
  return (
    <section id="about" aria-labelledby="closing-heading" className="relative isolate mt-(--space-section) scroll-mt-20 overflow-hidden pt-(--space-block)">
      <NightSky />
      {children && <div className="mb-(--space-section)">{children}</div>}
      <div className="nk-reveal gutter relative mx-auto max-w-5xl pt-[clamp(4rem,9vw,7rem)] pb-[clamp(9rem,20vw,16rem)] text-center">
        <BrandMark className="mx-auto h-16 w-auto md:h-20" />
        <h2 id="closing-heading" className="mx-auto mt-6 max-w-3xl font-display text-chapter font-semibold tracking-[-0.02em] text-balance text-ink">
          One more story before bed?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-pretty text-ink/85">
          Pick a mood and we’ll line up the trailers.
        </p>
        <nav aria-label="Genres" className="mt-8">
          <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-2">
            {GENRES.map((genre) => (
              <li key={genre.slug}>
                <Link href={`/genres/${genre.slug}`} className="nk-chip">
                  {genre.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mx-auto mt-14 max-w-2xl text-sm leading-relaxed text-pretty text-ink-muted">
          Kahani means “story” in Urdu. NetKahani is trailers only: films and their details come from TMDB, every trailer plays
          from its official YouTube upload, and the scenes along the way are original drawings made for this site.
        </p>
      </div>
    </section>
  );
}

/** The closing backdrop: deep night, stars, a full moon and a rooftop line. Decoration only. */
function NightSky() {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#0b1020_0%,#171338_45%,#24163f_75%,#0b1020_100%)]" />
      {/* Anchored to the bottom at the scene's own shape, so the rooftops keep
          their size however tall the section grows. */}
      <svg viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[clamp(320px,42vw,620px)] w-full" focusable="false">
        <g fill="#f4efe6">
          {STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} opacity={0.25 + (i % 5) * 0.12} />)}
        </g>
        {/* A full moon (never a crescent: CLAUDE.md) with a soft halo. */}
        <circle cx="1450" cy="120" r="80" fill="#f3d58a" opacity="0.08" />
        <circle cx="1450" cy="120" r="38" fill="#f6e7c1" opacity="0.92" />
        {/* Rooftops: flat roofs, water tanks, an antenna and a few lit windows. */}
        <path
          d="M0 520 V470 H120 V440 H210 V480 H330 V430 H360 V410 H400 V430 H470 V470 H600 V450 H720 V480 H860 V440 H980 V470 H1090 V420 H1120 V400 H1160 V420 H1240 V460 H1380 V440 H1490 V470 H1600 V600 H0 Z"
          fill="#120a22"
        />
        {/* TV antennas: a pole with three bars getting shorter towards the top
            (a fishbone, so it never reads as a cross). */}
        <path d="M368 410 V356 M350 364 H386 M354 374 H382 M358 384 H378 M1130 400 V346 M1112 354 H1148 M1116 364 H1144 M1120 374 H1140" stroke="#120a22" strokeWidth="3" />
        <g fill="#ffcf84" opacity="0.75">
          <rect x="150" y="490" width="10" height="14" /><rect x="250" y="500" width="10" height="14" /><rect x="640" y="478" width="10" height="14" />
          <rect x="900" y="470" width="10" height="14" /><rect x="1180" y="452" width="10" height="14" /><rect x="1420" y="476" width="10" height="14" />
        </g>
      </svg>
      <div className="nk-grain absolute inset-0" />
      {/* The rooftops sink into the footer's midnight. */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent to-midnight" />
    </div>
  );
}
