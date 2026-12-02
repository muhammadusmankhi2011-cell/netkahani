import Image from "next/image";
import { PlayIcon } from "lucide-react";
import { SCENE_MOOD } from "@/lib/art";
import { formatReleaseDate } from "@/lib/format";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { TitleWithTrailer } from "@/lib/tmdb-browse";
import type { ReactNode } from "react";
import { PlayTrailerButton } from "../player/PlayTrailerButton";
import { toPlayItem } from "../player/types";
import { SceneBackdrop } from "../scene/SceneBackdrop";
import { OpensIn } from "./OpensIn";

/**
 * The Trailers page header, as a projection booth. A graded film backdrop
 * fills the room, a cone of projector light crosses it from the upper right,
 * and the newest trailer stands on the screen at the end of the beam, in a
 * frame with a row of marquee bulbs (the whole screen is the play button:
 * it opens the fullscreen player). The words and the filters stand on the
 * left. Everything is still; the page's motion is the scroll (the reel below).
 */
export function BoothHero({ latest, queue, filters }: { latest: TitleWithTrailer | null; queue: ReturnType<typeof toPlayItem>[]; filters: ReactNode }) {
  const screen = latest ? tmdbImageUrl(latest.title.backdropPath ?? latest.title.posterPath, "w1280") : null;
  const added = formatReleaseDate(latest?.trailer?.publishedAt.slice(0, 10));
  const opens = latest?.title.releaseDate ?? null;
  return (
    <header id="screen" data-rail="screen" className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <SceneBackdrop mood={SCENE_MOOD["cinema-hall"]} seed={7} priority />
        {/* The beam: a soft wedge of warm light from the top right corner towards the screen. */}
        <div className="absolute inset-0 [clip-path:polygon(100%_0,100%_0,22%_100%,64%_100%)] bg-linear-to-bl from-[rgb(255_226_170/0.5)] via-[rgb(255_226_170/0.16)] via-55% to-transparent" />
        <div className="absolute inset-0 bg-linear-to-b from-midnight/75 via-midnight/60 via-55% to-midnight" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_0%_60%,rgb(11_16_32/0.92),transparent_75%)]" />
      </div>
      <div className="gutter mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)] items-center gap-10 pt-32 pb-14 lg:min-h-[min(80svh,720px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14 lg:pt-28">
        <div className="nk-hdr-words">
          <h1 className="animate-rise font-display text-hero font-semibold tracking-[-0.02em] text-balance text-ink [animation-delay:90ms]">Roll the trailers.</h1>
          <p className="mt-4 max-w-md animate-rise text-lg leading-relaxed text-pretty text-ink/90 [animation-delay:180ms]">
            The newest official trailers from films in cinemas now and opening soon, straight from the reel.
          </p>
          <div className="mt-7 animate-rise [animation-delay:270ms]">{filters}</div>
        </div>
        {latest && (
          <div className="animate-rise [animation-delay:200ms]">
            <p className="mb-3 flex flex-wrap items-center gap-x-3 text-xs font-semibold tracking-[0.22em] text-ink/85 uppercase">
              <span aria-hidden="true" className="size-2 rounded-full bg-gold shadow-[0_0_12px_3px_rgb(230_180_80/0.7)]" />
              Now showing
              <OpensIn date={opens} className="text-gold-soft" />
            </p>
            {/* The screen: marquee bulbs on top, a gold edge, the backdrop, a play disc. */}
            <div className="rounded-[14px] bg-[#1b0f2a] p-2 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9),0_0_0_2px_rgb(230_180_80/0.8)] sm:p-3">
              <div aria-hidden="true" className="mx-1 mb-2 h-2 bg-[radial-gradient(circle,#fff3c8_0_2.2px,transparent_3px)] bg-size-[18px_8px] bg-repeat-x opacity-90" />
              <PlayTrailerButton queue={queue} index={0} variant="bare" className="group/screen relative block aspect-video w-full overflow-hidden rounded-md bg-surface text-left">
                {screen && <Image src={screen} alt="" fill priority sizes="(max-width: 1024px) 92vw, 52vw" className="object-cover transition-transform duration-700 ease-(--ease-out-soft) group-hover/screen:scale-[1.03]" />}
                <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-midnight/85 via-transparent to-midnight/20" />
                <span aria-hidden="true" className="absolute top-1/2 left-1/2 inline-flex size-20 -translate-1/2 items-center justify-center rounded-full bg-ink text-midnight shadow-[0_14px_30px_-10px_rgb(0_0_0/0.9)] transition-transform duration-200 ease-(--ease-ui) group-hover/screen:scale-110">
                  <span className="absolute -inset-3 rounded-full bg-[radial-gradient(closest-side,rgb(247_191_122/0.55),transparent)] opacity-60 transition-opacity duration-300 group-hover/screen:opacity-100" />
                  <PlayIcon className="relative size-8 translate-x-0.5 fill-current" />
                </span>
                <span className="absolute inset-x-4 bottom-3 block">
                  <span className="block font-display text-2xl font-semibold text-ink sm:text-3xl">{latest.title.title}</span>
                  <span className="block text-sm text-ink/85">{latest.trailer?.name}{added ? `, added ${added}` : ""}</span>
                </span>
              </PlayTrailerButton>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
