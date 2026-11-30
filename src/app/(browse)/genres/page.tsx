import Link from "next/link";
import type { Metadata } from "next";
import { GENRES, type SceneId } from "@/lib/genres";

export const metadata: Metadata = {
  title: "Genres",
  description: "Browse trailers by genre: every TMDB film genre, from action to westerns.",
};

// A small colour cue per scene so the grid has rhythm without images.
// Muted tints of the brand palette; the text stays ink on surface.
const SCENE_TINT: Record<SceneId, string> = {
  "mountains-dawn": "from-[#5a4d8f]/35",
  "truck-highway": "from-maroon/45",
  "chai-dhaba": "from-[#a0461a]/35",
  "cinema-hall": "from-[#4a2468]/45",
  "rooftop-kites": "from-[#3f8f8a]/30",
  "rain-neon": "from-[#1d2a5c]/60",
};

export default function GenresPage() {
  return (
    <section className="gutter mx-auto max-w-7xl pt-28 pb-20 sm:pt-32">
      <h1 className="font-display text-hero font-semibold text-balance text-ink">Browse by genre</h1>
      <p className="mt-4 max-w-xl leading-relaxed text-pretty text-ink-muted">
        Every genre on TMDB. Pick a mood, then sort by what’s popular, newest or best rated.
      </p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {GENRES.map((genre) => (
          <li key={genre.slug}>
            <Link
              href={`/genres/${genre.slug}`}
              className={`group flex min-h-32 flex-col rounded-2xl border border-ink/10 bg-linear-to-br ${SCENE_TINT[genre.scene]} to-surface to-70% p-5 transition-[transform,border-color] duration-200 ease-(--ease-out-soft) hover:-translate-y-1 hover:border-ink/35 focus-visible:-translate-y-1`}
            >
              <h2 className="font-display text-2xl font-semibold text-ink">{genre.label}</h2>
              <p className="mt-2 leading-relaxed text-pretty text-ink-muted">{genre.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
