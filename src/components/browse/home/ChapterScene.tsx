import Link from "next/link";
import type { SceneId } from "@/lib/genres";
import { SCENES, SceneFrame } from "../scene/scenes";
import { ChapterPlane, ChapterTrack, ChapterWords } from "./ChapterMotion";

type ChapterSceneProps = {
  id: string;
  scene: SceneId;
  title: string;
  description: string;
  /** Where the chapter's "see all" link goes (a genre page). */
  href: string;
  linkLabel: string;
  /** Hold the scene on screen for a while (desktop) so its signature plays out. */
  pin?: boolean;
};

/**
 * The opening of a home page chapter: a full-bleed illustrated scene with
 * the chapter's name riding on it. Wider screens: the scene fills the stage
 * and the words sit bottom-left, where every scene keeps its darkest part.
 * Phones: the scene is its own picture and the words follow below it.
 */
export function ChapterScene({ id, scene, title, description, href, linkLabel, pin = false }: ChapterSceneProps) {
  const headingId = `${id}-heading`;
  return (
    <ChapterTrack
      labelledBy={headingId}
      pin={pin}
      className="relative isolate flex flex-col overflow-hidden [--art-h:clamp(200px,58vw,340px)] sm:min-h-[clamp(380px,72svh,720px)] sm:justify-end"
    >
      <div aria-hidden="true" className="relative -z-10 h-(--art-h) overflow-hidden sm:absolute sm:inset-0 sm:h-auto">
        <SceneFrame scene={scene}>
          {SCENES[scene].map((layer, i) => (
            <ChapterPlane key={i} depth={layer.depth} move={layer.move}>
              {layer.art}
            </ChapterPlane>
          ))}
        </SceneFrame>
        <div className="nk-grain absolute inset-0" />
        {/* The scene opens out of the midnight page and sinks back into it,
            so it reads as a window, not a box. The words get a corner shade
            (a band on phones, where they span the width). */}
        <div className="absolute inset-x-0 top-0 h-1/5 bg-linear-to-b from-midnight to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-b from-transparent to-midnight" />
        <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_58%_78%_at_0%_100%,rgb(11_16_32/0.94),rgb(11_16_32/0.7)_45%,transparent_75%)] sm:block" />
      </div>
      <ChapterWords className="gutter -mt-6 pb-6 sm:mt-0 sm:pb-12">
        <div id={id} className="max-w-2xl scroll-mt-24">
          <h2 id={headingId} className="font-display text-chapter font-semibold tracking-[-0.02em] text-balance text-ink">
            {title}
          </h2>
          <p className="mt-3 max-w-lg text-lg leading-relaxed text-pretty text-ink/85">{description}</p>
          <Link href={href} className="nk-link mt-4 inline-flex min-h-11 items-center text-base font-semibold text-ink">
            {linkLabel}
          </Link>
        </div>
      </ChapterWords>
    </ChapterTrack>
  );
}
