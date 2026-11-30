import Link from "next/link";
import { BROWSE_GENRES } from "@/lib/genres";

export default function GenresPage() {
  return (
    <section className="gutter mx-auto max-w-6xl pt-28 pb-20 sm:pt-32">
      <h1 className="font-display text-hero font-semibold text-balance text-ink">Browse by genre</h1>
      <p className="mt-4 max-w-xl leading-relaxed text-pretty text-ink-muted">Find a trailer for the mood you are in.</p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BROWSE_GENRES.map((genre) => (
          <li key={genre.slug}>
            <Link href={`/genres/${genre.slug}`} className="group block min-h-40 rounded-2xl border border-ink/15 bg-surface p-6 transition-transform duration-200 ease-(--ease-out-soft) hover:-translate-y-1 hover:border-gold/60 focus-visible:-translate-y-1">
              <h2 className="font-display text-3xl font-semibold text-ink">{genre.label}</h2>
              <p className="mt-3 max-w-sm leading-relaxed text-ink-muted">{genre.description}</p>
              <span className="mt-5 inline-block text-sm font-medium text-gold-soft">See titles</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
