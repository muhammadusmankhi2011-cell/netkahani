import type { ReactNode } from "react";
import { SCENE_MOOD } from "@/lib/art";
import { seedOf } from "@/lib/art-pool";
import type { SceneId } from "@/lib/genres";
import { HeaderFrame } from "./HeaderFrame";
import { SceneBackdrop } from "./scene/SceneBackdrop";

type PageHeaderProps = {
  title: string;
  /** One short line under the title, in the product's own voice. */
  description?: ReactNode;
  /** Which kind of scene: a genre's scene, or "dusk" (the brand's own, for pages that are not a genre). */
  scene: SceneId | "dusk";
  /** A specific TMDB backdrop path to use (the genre's top film, the title's own). Otherwise one is picked for the mood. */
  backdrop?: string | null;
  size?: "tall" | "short";
  children?: ReactNode;
  headingId?: string;
  /** An id on the header (for the side rail). */
  id?: string;
};

/**
 * The page header for every page below the home page: a real movie backdrop
 * painted in the page's mood (see SceneBackdrop), the title, a line of copy
 * and optional controls. The seed is the title, so each page gets its own
 * picture. Server-side; client code that needs a header uses HeaderFrame.
 */
export function PageHeader({ scene, backdrop, ...rest }: PageHeaderProps) {
  const mood = SCENE_MOOD[scene];
  return <HeaderFrame mood={mood} art={<SceneBackdrop mood={mood} seed={seedOf(rest.title)} backdrop={backdrop} priority />} {...rest} />;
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
