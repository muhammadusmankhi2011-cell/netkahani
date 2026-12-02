import type { Title } from "@/types/title";
import { PlayQueue } from "../player/PlayQueue";
import { toPlayItem } from "../player/types";
import { TonightsPicks } from "./TonightsPicks";

/**
 * The plain version of Tonight's picks, for phones, tablets and reduced
 * motion. On desktop with motion allowed the same five picks hang in the
 * story's lobby instead (story/Lobby) and CSS hides this section.
 * The first section of the night ground. Centred, unlike the left-aligned
 * rows below it, so the two neighbouring sections never share a skeleton.
 */
export function PicksSection({ titles }: { titles: Title[] }) {
  return (
    <section aria-labelledby="picks-heading" data-rail="lobby" className="nk-picks-static pt-8 pb-16 md:pt-12 md:pb-20">
      <div className="gutter text-center">
        <h2 id="picks-heading" className="font-display text-section font-semibold text-balance text-ink">
          Tonight’s picks
        </h2>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-pretty text-ink-muted">
          Five stories for a long evening. Select the middle card to see what it’s about.
        </p>
      </div>
      <div className="mt-6 md:mt-8">
        {/* Play trailer on a flipped card can step through all five picks. */}
        <PlayQueue items={titles.map((title) => toPlayItem(title))}>
          <TonightsPicks titles={titles} />
        </PlayQueue>
      </div>
    </section>
  );
}
