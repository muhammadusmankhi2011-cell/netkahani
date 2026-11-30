import Link from "next/link";
import type { Title } from "@/types/title";
import { PosterPlaceholder } from "./PosterPlaceholder";

/**
 * One poster in a row. Links to the title's detail page (built in Milestone 2).
 *
 * Hover and keyboard focus behave the same: the card grows a little and a
 * gold edge with a soft glow fades in. Only transform and opacity animate.
 * Milestone 1b swaps the plain gold edge for the ornate jali frame.
 *
 * Milestone 2: when `posterPath` is set, render the TMDB poster with
 * next/image here (alt = the title) once the image host is allow-listed.
 */
export function TitleCard({ title }: { title: Title }) {
  return (
    <Link
      href={`/title/${title.id}`}
      className="group/card relative block aspect-2/3 rounded-xl transition-transform duration-300 ease-(--ease-out-soft) hover:z-10 hover:scale-[1.04] focus-visible:z-10 focus-visible:scale-[1.04] active:scale-[1.02]"
    >
      <div className="size-full overflow-hidden rounded-[inherit] bg-surface">
        <PosterPlaceholder title={title} />
      </div>
      {/* Gold edge and glow: a separate layer so its fade is opacity-only. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 shadow-[0_0_0_1.5px_var(--color-gold),0_10px_32px_-6px_rgb(230_180_80/0.4)] transition-opacity duration-300 ease-(--ease-out-soft) group-hover/card:opacity-100"
      />
    </Link>
  );
}
