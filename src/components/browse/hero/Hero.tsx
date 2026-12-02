import Link from "next/link";
import { InfoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Title } from "@/types/title";
import type { Trailer } from "@/types/tmdb";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { HeroArt } from "./HeroArt";
import { HeroShades } from "./HeroShades";
import { HeroStage } from "../story/HeroStage";
import { SidePieces } from "../story/SidePieces";
import { DoorFlood, LightSweep, ScrollCue, SplitHeadline, TextFade } from "../story/StoryEffects";
import { Lobby } from "../story/Lobby";
import { StoryTrack } from "../story/StoryTrack";
import { TourBeats } from "../story/TourBeats";
import { TourButtons } from "../tour/TourButtons";

// Entrance choreography: each block rises in 90ms after the previous one.
// The delay sits on wrappers, never on the buttons, so hovers never lag.
const rise = "animate-rise";
const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

/**
 * Landing hero: the illustrated dusk scene with the brand headline and the
 * featured title's actions. On tablet and desktop the scene's planes move
 * at different speeds as you scroll and dusk deepens into night; phones and
 * reduced motion get the same scene, still.
 */
export function Hero({ featured, trailer, picks, total }: { featured: Title; trailer: Trailer | null; picks: Title[]; total: number }) {
  const genre = featured.genres[0]?.toLowerCase() ?? "story";
  // "a 2026 sci-fi", "an action", "a story": the year can be missing in TMDB data.
  const kind = featured.year !== null ? `${featured.year} ${genre}` : genre;
  const article = /^[aeiou]/.test(kind) ? "an" : "a";
  const detailHref = `/title/${featured.id}?type=${featured.mediaType}`;

  return (
    <StoryTrack
      labelledBy="hero-title"
      className="relative isolate flex flex-col overflow-hidden lg:h-svh lg:min-h-[640px] lg:max-h-[1080px] lg:flex-row lg:items-center"
    >
      {/* Phones/tablets: the art is its own block and the text follows it in
          normal flow, overlapping only the dark, faded street, so the words
          never sit on the cinema or the kerb's warm line.
          Desktop: the art fills the hero and the text sits on a left shade.
          overflow-hidden: planes are drawn past the frame so they can move. */}
      <div
        aria-hidden="true"
        className="relative -z-20 h-[min(60svh,520px)] min-h-[360px] overflow-hidden [container-type:size] pointer-events-none sm:h-[min(66svh,620px)] lg:absolute lg:inset-0 lg:h-full lg:min-h-0"
      >
        <HeroStage>
          <HeroArt shade={<HeroShades />} />
        </HeroStage>
        <SidePieces posters={picks.filter((t) => t.posterPath && t.id !== featured.id).slice(0, 1)} />
      </div>

      <TextFade className="gutter relative -mt-4 w-full pb-20 sm:-mt-8 lg:mt-0 lg:pb-16">
        <div className="max-w-xl">
          <div className={rise} style={delay(0)}>
            {/* Decorative: the Urdu for "story", the brand's accent word. */}
            <span lang="ur" dir="rtl" aria-hidden="true" className="inline-block font-urdu text-4xl leading-[1.9] text-gold-soft lg:text-5xl">
              کہانی
            </span>
          </div>
          {/* The headline splits and leaves as you walk towards the door. */}
          <div className={rise} style={delay(90)}>
            <SplitHeadline
              id="hero-title"
              text="Every story starts with a trailer."
              className="font-display text-hero font-semibold tracking-[-0.02em] text-balance"
            />
          </div>
          <p className={`${rise} mt-5 max-w-md text-lg leading-relaxed text-pretty text-ink/90`} style={delay(180)}>
            Discover what to watch next, one trailer at a time.
          </p>
          <p className={`${rise} mt-6 text-sm text-ink-muted`} style={delay(270)}>
            Featured tonight: <span className="font-medium text-ink">{featured.title}</span>, {article} {kind}.
          </p>
          <div className={`${rise} mt-4 flex gap-3`} style={delay(360)}>
            <PlayTrailerButton
              queue={[toPlayItem(featured, trailer)]}
              index={0}
              className="flex-1 sm:flex-none"
              unavailableClassName="flex flex-1 items-center text-sm font-medium text-ink-muted sm:flex-none"
            />
            <Button asChild variant="secondary" className="flex-1 sm:flex-none">
              <Link href={detailHref} aria-label={`More info about ${featured.title}`}>
                <InfoIcon aria-hidden="true" />
                More info
              </Link>
            </Button>
          </div>
          <div className={`${rise} mt-3 flex flex-wrap items-center gap-x-4 gap-y-2`} style={delay(450)}>
            <TourButtons />
          </div>
        </div>
      </TextFade>
      {/* The doorway and the lobby (desktop with motion; see Lobby). */}
      <TourBeats featured={featured} trailer={trailer} total={total} />
      <ScrollCue />
      <DoorFlood />
      <Lobby titles={picks} />
      <LightSweep />
    </StoryTrack>
  );
}
