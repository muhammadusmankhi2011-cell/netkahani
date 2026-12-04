import Link from "next/link";
import { CreditsRoll } from "./CreditsRoll";

const CREDITS: Array<[role: string, name: string]> = [
  ["Films, posters and stories", "TMDB"],
  ["Trailers", "The studios, on YouTube"],
  ["The streets, the lobby and the kites", "Drawn for NetKahani"],
  ["The word کہانی", "means story"],
  ["Made by", "Muhammad Usman"],
  ["Built with", "Claude Code"],
];

/**
 * The credits: the evening ends the way a film does. The names roll up the
 * screen as you scroll (desktop with motion; elsewhere they simply stand
 * in a column). The TMDB notice is required by TMDB's terms and keeps its
 * exact wording; the site footer repeats it. The only person named is the maker.
 */
export function EndCredits() {
  return (
    <section aria-labelledby="credits-heading" data-rail="credits" className="nk-credits-track relative mt-(--space-section)">
      <div className="nk-credits-stage relative flex flex-col items-center justify-center overflow-hidden py-24 text-center">
        <CreditsRoll>
          <p className="text-xs font-semibold tracking-[0.4em] text-gold-soft uppercase">Fin</p>
          <h2 id="credits-heading" className="mt-4 font-display text-[clamp(3rem,9vw,8rem)] leading-none font-semibold tracking-[-0.03em] text-ink">
            NetKahani
          </h2>
          <p lang="ur" dir="rtl" className="mt-2 font-urdu text-3xl text-gold-soft">کہانی</p>
          <dl className="mt-14 space-y-8">
            {CREDITS.map(([role, name]) => (
              <div key={role}>
                <dt className="text-xs tracking-[0.25em] text-ink-muted uppercase">{role}</dt>
                <dd className="mt-1 font-display text-2xl text-ink">{name}</dd>
              </div>
            ))}
          </dl>
          <p className="mx-auto mt-14 max-w-md text-sm leading-relaxed text-pretty text-ink-muted">
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
          <nav aria-label="Credits links" className="mt-8 flex flex-wrap justify-center gap-x-6">
            {[["/trailers", "Trailers"], ["/genres", "Genres"], ["/new-and-popular", "New & Popular"], ["/search", "Search"]].map(([href, label]) => (
              <Link key={href} href={href} className="nk-link inline-flex min-h-11 items-center text-ink">{label}</Link>
            ))}
          </nav>
          <p className="mt-14 font-display text-2xl text-balance text-gold-soft italic">Thanks for staying till the end. Come back tomorrow evening.</p>
        </CreditsRoll>
      </div>
    </section>
  );
}
