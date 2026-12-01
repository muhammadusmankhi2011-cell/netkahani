import { cacheLife } from "next/cache";
import Link from "next/link";
import { GENRES } from "@/lib/genres";
import { Logo } from "./Logo";

const COLUMNS = [
  {
    heading: "Browse",
    links: [
      { href: "/", label: "Home" },
      { href: "/trailers", label: "New trailers" },
      { href: "/new-and-popular", label: "New & Popular" },
      { href: "/new-and-popular?tab=upcoming", label: "Coming soon" },
      { href: "/search", label: "Search" },
    ],
  },
  {
    heading: "Genres",
    links: [
      ...GENRES.filter((genre) => ["action", "comedy", "drama", "family", "horror", "sci-fi"].includes(genre.slug)).map((genre) => ({ href: `/genres/${genre.slug}`, label: genre.label })),
      { href: "/genres", label: "All genres" },
    ],
  },
  {
    heading: "NetKahani",
    links: [
      { href: "/#about", label: "About NetKahani" },
      { href: "/my-list", label: "My List (coming soon)" },
      { href: "/signin", label: "Sign in (coming soon)" },
    ],
  },
] as const;

const link =
  // The site's one link look (.nk-link: a line draws in from the left), and
  // it brightens by opacity. 80% ink on midnight is still about 11:1.
  "nk-link inline-flex min-h-11 items-center text-ink opacity-80 transition-opacity duration-150 ease-(--ease-ui) hover:opacity-100 before:opacity-0!";

/**
 * Site footer. The TMDB notice is required by TMDB's API terms and must keep
 * this exact wording. Milestone 5: add TMDB's official logo beside it
 * (from themoviedb.org/about/logos-attribution), which the terms also ask for.
 */
/**
 * With Cache Components on, reading the clock while prerendering is a build
 * error. Caching it for a day keeps the footer static and the year current.
 */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export function Footer() {
  return (
    <footer className="gutter mt-(--space-section) border-t border-ink/10 pt-12 pb-8 text-sm text-ink-muted">
      <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-3">
          <Logo withUrdu={false} />
          <p className="max-w-xs leading-relaxed text-pretty">
            Find films and series by watching their official trailers. Trailers only: nothing here streams a full film.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.heading} aria-label={`Footer: ${column.heading}`}>
            <h2 className="font-display text-base font-semibold text-ink">{column.heading}</h2>
            <ul className="mt-2">
              {column.links.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mt-10 flex flex-col gap-3 border-t border-ink/10 pt-6 text-xs leading-relaxed md:flex-row md:items-baseline md:justify-between">
        <p className="max-w-xl text-pretty">
          Film and series data from{" "}
          <a href="https://www.themoviedb.org" className="nk-link text-ink">
            TMDB
          </a>
          . This product uses the TMDB API but is not endorsed or certified by TMDB. Trailers play from YouTube.
        </p>
        <p>
          © <CopyrightYear /> NetKahani
        </p>
      </div>
    </footer>
  );
}
