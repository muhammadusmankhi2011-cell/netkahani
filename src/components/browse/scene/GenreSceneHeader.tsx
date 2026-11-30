import type { ReactNode } from "react";
import type { SceneId } from "@/lib/genres";
import { SceneStill } from "./scenes";

/**
 * A short illustrated header for a genre page: the scene on top, the
 * genre's name and an optional line of text over a fade into midnight, so
 * the rows that follow sit on the normal page background.
 *
 * Six scenes exist (scenes.tsx); each genre names its scene in lib/genres.ts.
 *
 * Still by default: the only motion is a slow mist drift, which stops on
 * phones and under reduced motion (CSS in globals.css).
 */

export type GenreScene = SceneId;

type GenreSceneHeaderProps = {
  scene: GenreScene;
  /** The genre's name, rendered as the page heading. */
  title: string;
  /** One short sentence under the heading. */
  description?: string;
  /** Heading level: h1 when this is the page title (default), h2 inside a page. */
  headingLevel?: "h1" | "h2";
  /** Id for the heading, so the section can be labelled by it. */
  headingId?: string;
  /** Extra content under the text, e.g. a sort control. */
  children?: ReactNode;
};

export function GenreSceneHeader({ scene, title, description, headingLevel = "h1", headingId, children }: GenreSceneHeaderProps) {
  const Heading = headingLevel;
  return (
    <header className="relative isolate flex min-h-(--art-h) flex-col justify-end overflow-hidden [--art-h:clamp(280px,46svh,460px)]">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <SceneStill scene={scene} />
        <div className="nk-grain absolute inset-0" />
        {/* Fade to midnight at the bottom, plus a shade behind the text
            (a band on phones, a corner glow wider up): keeps it above 4.5:1. */}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-b from-transparent to-midnight" />
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-b from-transparent via-midnight/80 to-midnight sm:hidden" />
        <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_60%_85%_at_0%_100%,rgb(11_16_32/0.92),rgb(11_16_32/0.7)_45%,transparent_75%)] sm:block" />
      </div>
      <div className="gutter pt-28 pb-8 md:pb-10">
        <Heading id={headingId} className="font-display text-section font-semibold text-balance text-ink">
          {title}
        </Heading>
        {description ? <p className="mt-2 max-w-xl leading-relaxed text-pretty text-ink/85">{description}</p> : null}
        {children}
      </div>
    </header>
  );
}
