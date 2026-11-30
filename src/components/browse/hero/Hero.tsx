import Link from "next/link";
import { InfoIcon, PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Title } from "@/types/title";
import { HeroArt } from "./HeroArt";
import { ParallaxSection, ScrollFade, ScrollVeil } from "./HeroParallax";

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
export function Hero({ featured }: { featured: Title }) {
  const genre = featured.genres[0]?.toLowerCase() ?? "story";
  const detailHref = `/title/${featured.id}`;

  return (
    <ParallaxSection
      labelledBy="hero-title"
      className="relative isolate flex flex-col overflow-hidden lg:h-svh lg:min-h-[640px] lg:max-h-[1080px] lg:flex-row lg:items-center"
    >
      {/* Phones/tablets: the art is its own block and the text follows it in
          normal flow, overlapping only the dark, faded pool, so the words
          never sit on the hall or the wall's gold line.
          Desktop: the art fills the hero and the text sits on a left shade.
          overflow-hidden: planes are drawn past the frame so they can move. */}
      <div
        aria-hidden="true"
        className="relative -z-20 h-[min(60svh,520px)] min-h-[360px] overflow-hidden sm:h-[min(66svh,620px)] lg:absolute lg:inset-0 lg:h-full lg:min-h-0"
      >
        <HeroArt shade={<HeroShades />} />
        <ScrollVeil />
      </div>

      <ScrollFade className="gutter relative -mt-4 w-full pb-20 sm:-mt-8 lg:mt-0 lg:pb-16">
        <div className="max-w-xl">
          <div className={rise} style={delay(0)}>
            {/* Decorative: the Urdu for "story", the brand's accent word. */}
            <span lang="ur" dir="rtl" aria-hidden="true" className="inline-block font-urdu text-4xl leading-[1.9] text-gold-soft lg:text-5xl">
              کہانی
            </span>
          </div>
          <h1
            id="hero-title"
            className={`${rise} font-display text-hero font-semibold tracking-[-0.02em] text-balance`}
            style={delay(90)}
          >
            Every story starts with a trailer.
          </h1>
          <p className={`${rise} mt-5 max-w-md text-lg leading-relaxed text-pretty text-ink/90`} style={delay(180)}>
            Discover what to watch next, one trailer at a time.
          </p>
          <p className={`${rise} mt-6 text-sm text-ink-muted`} style={delay(270)}>
            Featured tonight: <span className="font-medium text-ink">{featured.title}</span>, a {featured.year} {genre}.
          </p>
          <div className={`${rise} mt-4 flex gap-3`} style={delay(360)}>
            {/* Milestone 2 turns Play trailer into the TrailerModal; both link to the detail page for now. */}
            <Button asChild className="flex-1 sm:flex-none">
              <Link href={`${detailHref}#trailer`} aria-label={`Play trailer for ${featured.title}`}>
                <PlayIcon className="fill-current" aria-hidden="true" />
                Play trailer
              </Link>
            </Button>
            <Button asChild variant="secondary" className="flex-1 sm:flex-none">
              <Link href={detailHref} aria-label={`More info about ${featured.title}`}>
                <InfoIcon aria-hidden="true" />
                More info
              </Link>
            </Button>
          </div>
        </div>
      </ScrollFade>
    </ParallaxSection>
  );
}

/**
 * Shades that keep the text readable. They sit inside the scene, above the
 * sky and hall but below the frame, lanterns and foreground (see HeroArt),
 * so they darken only what is behind the words.
 */
function HeroShades() {
  return (
    <>
      {/* Phones/tablets: the pool fades to midnight where the text begins.
          -bottom-px: the block's height is fractional, so the fade reaches
          one pixel past it to hide the seam. */}
      <div className="absolute inset-x-0 -bottom-px h-2/5 bg-linear-to-b from-transparent via-midnight/80 via-70% to-midnight lg:hidden" />
      {/* Desktop: an oval shade centred on the text block, not a full-height
          band, so the left lantern, pillar and balustrade stay clear. Keeps
          body text above 4.5:1 over the rose and coral sky. */}
      <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_54%_58%_at_18%_50%,rgb(11_16_32/0.9),rgb(11_16_32/0.72)_45%,transparent)] lg:block" />
      {/* Desktop: the pool sinks into the browse area (start of the journey). */}
      <div className="absolute inset-x-0 bottom-0 hidden h-56 bg-linear-to-b from-transparent via-midnight/70 via-60% to-midnight lg:block" />
    </>
  );
}
