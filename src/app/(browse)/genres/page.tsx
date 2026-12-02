import Link from "next/link";
import type { Metadata } from "next";
import { ChapterRail } from "@/components/browse/ChapterRail";
import { PageHeader } from "@/components/browse/PageHeader";
import { SceneBackdrop } from "@/components/browse/scene/SceneBackdrop";
import { SCENE_MOOD } from "@/lib/art";
import { DISTRICTS, GENRES, genresIn } from "@/lib/genres";

export const metadata: Metadata = {
  title: "Genres",
  description: "Browse trailers by genre: every TMDB film genre, from action to westerns.",
};

// Bento spans on wide screens (six columns): a big neon street, then the
// rest in pairs and threes, so the six tiles never line up as a plain grid.
const SPANS = ["lg:col-span-4 lg:row-span-2", "lg:col-span-2 lg:row-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-6"];

/**
 * Genres as a map of the town: the six illustrated corners (the same scenes
 * as the home page chapters), each holding its genres as chips. One tap on
 * a chip opens that genre. Every genre appears exactly once.
 */
export default function GenresPage() {
  return (
    <>
      <ChapterRail
        items={[{ id: "top", label: "The map" }, ...DISTRICTS.map((district) => ({ id: district.scene, label: district.name }))]}
        label="Corners of town"
      />
      <PageHeader
        id="top"
        scene="dusk"
        title="Pick a corner of town"
        description={`${GENRES.length} genres in six corners. Each one opens its trailers, sorted by what’s popular, newest or best rated.`}
      />
      <ul className="gutter mx-auto grid max-w-[1600px] gap-3 pb-(--space-section) sm:grid-cols-2 md:gap-4 lg:auto-rows-[minmax(15rem,auto)] lg:grid-cols-6">
        {DISTRICTS.map((district, i) => (
          <li
            key={district.scene}
            id={district.scene}
            className={`nk-scrub scroll-mt-20 group/district relative isolate flex min-h-64 flex-col [--art-h:10rem] sm:[--art-h:20rem] justify-end overflow-hidden rounded-2xl ring-1 ring-ink/10 ${SPANS[i]} ${i === 0 ? "sm:col-span-2" : ""} ${i === 5 ? "sm:col-span-2" : ""}`}
          >
            {/* Phones: the scene is a band at the top of the tile and the words
                sit under it, so painted signs never land behind them. */}
            <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-(--art-h) overflow-hidden transition-transform duration-700 ease-(--ease-ui) group-hover/district:scale-[1.03] sm:inset-0 sm:h-auto">
              <SceneBackdrop mood={SCENE_MOOD[district.scene]} seed={i * 3 + 1} width={640} />
            </div>
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-midnight via-midnight/80 via-50% to-midnight/5 max-sm:via-midnight/95 max-sm:via-60%" />
            <div className="p-5 pt-36 sm:p-6">
              <h2 className="font-display text-2xl font-semibold text-ink md:text-3xl">{district.name}</h2>
              <p className="mt-1.5 max-w-md text-pretty text-ink/80">{district.line}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label={`Genres ${district.name.toLowerCase()}`}>
                {genresIn(district.scene).map((genre) => (
                  <li key={genre.slug}>
                    <Link href={`/genres/${genre.slug}`} className="nk-plaque font-semibold">
                      {genre.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
