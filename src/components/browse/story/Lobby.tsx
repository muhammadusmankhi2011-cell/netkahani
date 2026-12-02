import type { Title } from "@/types/title";
import { PlayQueue } from "../player/PlayQueue";
import { toPlayItem } from "../player/types";
import { LobbyDecor } from "./LobbyDecor";
import { LobbyWord } from "./LobbyWord";
import { PicksScrub } from "./PicksScrub";
import { LobbyReveal } from "./StoryEffects";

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
        <LobbyDecor />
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
