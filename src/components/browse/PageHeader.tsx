import type { ReactNode } from "react";
import type { SceneId } from "@/lib/genres";
import { DuskBackdrop } from "./scene/DuskBackdrop";
import { SceneStill } from "./scene/scenes";

type PageHeaderProps = {
  title: string;
  /** One short line under the title, in the product's own voice. */
  description?: ReactNode;
  /** The picture behind the words: one of the six scenes, or "dusk" (the town at dusk). */
  scene: SceneId | "dusk";
  /** "tall" for section pages; "short" where the content must come up fast (search). */
  size?: "tall" | "short";
  /** Controls under the words: tabs, sort, a search field. */
  children?: ReactNode;
  headingId?: string;
};

/**
 * The one page header for every page below the home page: a still scene
 * (the same artwork as the home chapters) fading into midnight, a big serif
 * title, a line of copy and an optional row of controls. The words arrive
 * once on load, title first (CSS `rise`, nothing on scroll). The scene is
 * decoration: hidden from assistive tech, no motion.
 */
export function PageHeader({ title, description, scene, size = "tall", children, headingId }: PageHeaderProps) {
  return (
    <header
      // --art-h: the scene's height on phones, where SceneStill keeps the
      // scene's own shape and slides it to its subject (globals.css,
      // .nk-scene-frame). It matches the header's minimum height.
      className={`relative isolate flex flex-col justify-end overflow-hidden ${
        size === "tall"
          ? "min-h-[clamp(340px,56svh,540px)] [--art-h:clamp(340px,56svh,540px)]"
          : "min-h-[clamp(260px,38svh,380px)] [--art-h:clamp(260px,38svh,380px)]"
      }`}
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {scene === "dusk" ? <DuskBackdrop /> : <SceneStill scene={scene} />}
        <div className="nk-grain absolute inset-0" />
        {/* Midnight rises from the bottom and gathers in the lower-left
            corner behind the words (keeps text above 4.5:1 on any scene). */}
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-b from-transparent via-midnight/80 via-60% to-midnight" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_90%_at_0%_100%,rgb(11_16_32/0.9),rgb(11_16_32/0.55)_50%,transparent_80%)]" />
        <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-midnight/70 to-transparent" />
      </div>
      <div className="gutter pt-28 pb-8 md:pb-10">
        <h1
          id={headingId}
          className="animate-rise font-display text-hero font-semibold tracking-[-0.02em] text-balance text-ink"
        >
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-xl animate-rise text-lg leading-relaxed text-pretty text-ink/85 [animation-delay:90ms]">{description}</p>
        )}
        {children && <div className="mt-6 animate-rise [animation-delay:180ms]">{children}</div>}
      </div>
    </header>
  );
}

/** The header's shape while a page loads, so nothing jumps when it arrives. */
export function PageHeaderSkeleton({ size = "tall" }: { size?: "tall" | "short" }) {
  return (
    <div
      aria-hidden="true"
      className={`gutter flex flex-col justify-end bg-linear-to-b from-surface/60 to-midnight pt-28 pb-8 md:pb-10 ${
        size === "tall" ? "min-h-[clamp(340px,56svh,540px)]" : "min-h-[clamp(260px,38svh,380px)]"
      }`}
    >
      <div className="nk-skeleton h-[clamp(2.4rem,4.8vw,4.25rem)] w-[min(28rem,70%)] rounded-xl" />
      <div className="nk-skeleton mt-4 h-5 w-[min(32rem,85%)] rounded-md" />
    </div>
  );
}
