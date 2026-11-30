import Link from "next/link";
import type { SceneId } from "@/lib/genres";
import { SCENES, SceneFrame } from "../scene/scenes";
import { ScenePlane, SceneSection } from "./SceneParallax";

type SceneBandProps = {
  id: string;
  scene: SceneId;
  title: string;
  description: string;
  /** Where "See all" goes (a genre page). */
  href: string;
  linkLabel: string;
};

/**
 * A chapter break in the home page journey: an illustrated scene that
 * drifts in depth as you scroll, then the rows of that genre underneath.
 * It fades in from the midnight page above and back out at the bottom, so
 * the scene reads as a window, not a box. The text sits bottom-left where
 * every scene keeps its quietest, darkest part.
 */
export function SceneBand({ id, scene, title, description, href, linkLabel }: SceneBandProps) {
  const headingId = `${id}-heading`;
  return (
    <SceneSection
      labelledBy={headingId}
      className="nk-reveal relative isolate mt-14 flex scroll-mt-20 flex-col overflow-hidden [--art-h:clamp(190px,56vw,320px)] sm:min-h-[clamp(340px,62svh,600px)] sm:justify-end md:mt-20"
    >
      {/* Phones: the scene is its own picture and the text follows below it.
          Wider screens: the scene fills the band behind the text. */}
      <div aria-hidden="true" className="relative -z-10 h-(--art-h) overflow-hidden sm:absolute sm:inset-0 sm:h-auto">
        <SceneFrame scene={scene}>
          {SCENES[scene].map((layer, i) => (
            <ScenePlane key={i} depth={layer.depth}>
              {layer.art}
            </ScenePlane>
          ))}
        </SceneFrame>
        <div className="nk-grain absolute inset-0" />
        {/* Thin fades join the scene to the midnight page above and below.
            The text gets its own shade: a band on phones, where it spans the
            width, and a corner glow on wider screens, so the art stays clear. */}
        <div className="absolute inset-x-0 top-0 h-1/6 bg-linear-to-b from-midnight to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-b from-transparent to-midnight sm:h-1/4" />
        <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_55%_75%_at_0%_100%,rgb(11_16_32/0.92),rgb(11_16_32/0.7)_45%,transparent_75%)] sm:block" />
      </div>
      <div id={id} className="gutter -mt-4 scroll-mt-24 pb-4 sm:mt-0">
        <h2 id={headingId} className="font-display text-section font-semibold text-balance text-ink">
          {title}
        </h2>
        <p className="mt-2 max-w-xl leading-relaxed text-pretty text-ink/85">{description}</p>
        <Link
          href={href}
          className="mt-4 inline-flex min-h-11 items-center rounded-full border border-ink/40 bg-midnight/50 px-4 text-sm font-medium text-ink backdrop-blur-sm transition-colors duration-200 ease-(--ease-out-soft) hover:border-ink"
        >
          {linkLabel}
        </Link>
      </div>
    </SceneSection>
  );
}
