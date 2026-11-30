import type { ReactNode } from "react";
import type { SceneId } from "@/lib/genres";
import { MountainsDawnArt } from "./MountainsDawnArt";

/**
 * A short illustrated header for a genre page: the scene on top, the
 * genre's name and an optional line of text over a fade into midnight, so
 * the rows that follow sit on the normal page background.
 *
 * One scene exists so far ("mountains-dawn"). Later scenes from CLAUDE.md
 * (painted truck, chai dhaba, old cinema hall) are added to SCENES.
 *
 * Still by default: the only motion is a slow mist drift, which stops on
 * phones and under reduced motion (CSS in globals.css).
 */

// Every scene id needs art here. Scenes not drawn yet borrow the mountains.
const SCENES: Record<SceneId, () => React.JSX.Element> = {
  "mountains-dawn": MountainsDawnArt,
  "truck-highway": MountainsDawnArt,
  "chai-dhaba": MountainsDawnArt,
  "cinema-hall": MountainsDawnArt,
  "rooftop-kites": MountainsDawnArt,
  "rain-neon": MountainsDawnArt,
};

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
  const Art = SCENES[scene];
  const Heading = headingLevel;
  return (
    <header className="relative isolate flex min-h-[clamp(280px,46svh,460px)] flex-col justify-end overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <Art />
        <div className="nk-grain absolute inset-0" />
        {/* Fade to midnight under the text: keeps it above 4.5:1. */}
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-b from-transparent via-midnight/70 via-50% to-midnight" />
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
