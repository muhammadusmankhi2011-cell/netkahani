import { cacheLife } from "next/cache";
import Link from "next/link";
import { Logo } from "./Logo";

const FOOTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/trailers", label: "Trailers" },
  { href: "/genres", label: "Genres" },
  { href: "/new-and-popular", label: "New & Popular" },
  { href: "/search", label: "Search" },
  { href: "/my-list", label: "My List" },
] as const;

const link =
  // Brightens by opacity (motion rules: transform/opacity only). 75% ink on
  // midnight is still about 10:1 contrast.
  "inline-flex min-h-11 items-center rounded-md text-ink opacity-75 transition-opacity duration-200 ease-(--ease-out-soft) hover:opacity-100";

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
    <footer className="gutter mt-8 border-t border-ink/10 pt-10 pb-8 text-sm text-ink-muted">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <Logo withUrdu={false} />
          <p className="max-w-sm leading-relaxed text-pretty">Find films and series by watching their official trailers.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {FOOTER_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-t border-ink/10 pt-6 text-xs leading-relaxed md:flex-row md:items-baseline md:justify-between">
        <p className="max-w-xl text-pretty">
          Film and series data from{" "}
          <a href="https://www.themoviedb.org" className="text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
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
