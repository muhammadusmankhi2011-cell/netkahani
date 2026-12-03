import type { Title } from "@/types/title";
import { PlayQueue } from "../player/PlayQueue";
import { toPlayItem } from "../player/types";
import { lobbySrcSet, WIDE_QUERY } from "./frameManifest";
import { LobbyLanterns } from "./LobbyDecor";
import { LobbyWord } from "./LobbyWord";
import { PicksScrub } from "./PicksScrub";
import { LobbyReveal } from "./StoryEffects";
import { PINNED_QUERY } from "./timeline";

/**
 * The lobby: where the door leads. Warm walls, giant TONIGHT painted behind
 * a wall of five poster cards that scroll turns. It lives inside the story
 * stage and only shows on desktop with motion allowed (CSS: .nk-story-lobby
 * in globals.css); everywhere else the same picks appear as the plain
 * carousel further down the page (PicksSection).
 */
export function Lobby({ titles }: { titles: Title[] }) {
  return (
    <LobbyReveal>
      {/* The heading names the carousel for assistive tech; the giant word is only paint. */}
      <div className="[--card-w:clamp(210px,min(21vw,34svh),330px)]">
        {/* The walls, floor and curtains as one picture (npm run frames), instead of a dozen
            gradients and masks that were each work for the graphics chip. */}
        <picture>
          {/* Two shapes, so a wide window does not get a stretched room. */}
          <source media={WIDE_QUERY} srcSet={lobbySrcSet("wide")} sizes="100vw" />
          <source media={PINNED_QUERY} srcSet={lobbySrcSet("tall")} sizes="100vw" />
          <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-fill" />
        </picture>
        <LobbyLanterns />
        <LobbyWord>Tonight</LobbyWord>
        <h2 id="picks-heading-lobby" className="absolute inset-x-0 top-[14%] text-center text-sm font-semibold tracking-[0.3em] text-gold-soft uppercase">
          Tonight’s picks
        </h2>
        <p aria-hidden="true" className="absolute inset-x-0 top-[calc(14%+1.75rem)] text-center text-xs tracking-[0.2em] text-ink/70 uppercase">
          Scroll to turn the cards
        </p>
        <PlayQueue items={titles.map((title) => toPlayItem(title))}>
          <PicksScrub titles={titles} />
        </PlayQueue>
      </div>
    </LobbyReveal>
  );
}
