import Link from "next/link";
import type { ReactNode } from "react";
import { SceneBackdrop } from "../scene/SceneBackdrop";
import type { PlayItem } from "../player/types";
import type { MoodId } from "@/lib/art";
import { HubAgain, HubMyList, HubSurprise } from "./HubActions";

/**
 * The Intermission: where the evening asks what you want. The last stop of the tour and of the side
 * rail, just before the credits. Every choice is a real link or button; each is a framed card with a
 * piece of art behind its name.
 */
export function Intermission({ surprise }: { surprise: PlayItem[] }) {
  return (
    <section id="intermission" aria-labelledby="intermission-heading" className="nk-hub gutter relative mt-(--space-section) flex min-h-svh items-center py-20">
      <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:items-center xl:gap-12">
        <div>
          <h2 id="intermission-heading" className="font-display text-[clamp(2.5rem,4.2vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.02em] text-ink">
            Intermission.
          </h2>
          <p className="mt-3 font-display text-2xl leading-snug text-balance text-gold-soft">What are we watching tonight?</p>
          <p className="mt-4 max-w-sm leading-relaxed text-pretty text-ink-muted">Stretch your legs, refill the chai, and pick a door.</p>
          <HubAgain />
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <li className="sm:col-span-2 lg:row-span-2">
            <Link href="/trailers" data-first-choice className="nk-choice h-full min-h-44 lg:min-h-88">
              <ChoiceFace mood="film" seed={3} label="Trailers" note="The projection booth: new, upcoming and now playing" big />
            </Link>
          </li>
          <li>
            <Link href="/genres" className="nk-choice h-full min-h-32 lg:min-h-40">
              <ChoiceFace mood="kite" seed={5} label="Genres" note="Pick a mood" />
            </Link>
          </li>
          <li>
            <Link href="/new-and-popular" className="nk-choice h-full min-h-32 lg:min-h-40">
              <ChoiceFace mood="ember" seed={7} label="New & Popular" note="What everyone is watching" />
            </Link>
          </li>
          <li>
            <Link href="/search" className="nk-choice h-full min-h-32 lg:min-h-40">
              <ChoiceFace mood="neon" seed={11} label="Search" note="Know what you want?" />
            </Link>
          </li>
          <li>
            <HubMyList>
              <ChoiceArt mood="chai" seed={13} />
            </HubMyList>
          </li>
          <li>
            <HubSurprise pool={surprise}>
              <ChoiceArt mood="dawn" seed={17} />
            </HubSurprise>
          </li>
        </ul>
      </div>
    </section>
  );
}

/** The art of a card, and the shade that keeps the words on it readable. */
function ChoiceArt({ mood, seed }: { mood: MoodId; seed: number }) {
  return (
    <span aria-hidden="true" className="nk-choice-art">
      <SceneBackdrop mood={mood} seed={seed} width={640} drift={false} />
      <span className="absolute inset-0 bg-linear-to-t from-midnight from-8% via-midnight/70 via-45% to-midnight/10" />
    </span>
  );
}

function ChoiceFace({ mood, seed, label, note, big = false }: { mood: MoodId; seed: number; label: ReactNode; note: string; big?: boolean }) {
  return (
    <>
      <ChoiceArt mood={mood} seed={seed} />
      <span className="nk-choice-words">
        <span className={`block font-display font-semibold text-ink ${big ? "text-4xl" : "text-2xl"}`}>{label}</span>
        <span className="mt-1 block text-sm leading-snug text-ink/85">{note}</span>
      </span>
    </>
  );
}
