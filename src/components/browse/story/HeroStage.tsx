"use client";

import type { ReactNode } from "react";
import { DriftingPetals } from "../hero/DriftingPetals";
import { frameSrcSet, WIDE_QUERY } from "./frameManifest";
import { StoryCanvas } from "./StoryCanvas";
import { StreetGone } from "./StoryEffects";
import { useStory } from "./StoryTrack";
import { PINNED_QUERY } from "./timeline";

// A 1x1 see-through picture: what everyone else gets, so phones download no frames.
const NOTHING = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * What stands behind the words of the hero.
 *  - Desktop with motion: the pre-rendered frames on one canvas (StoryCanvas), with the first frame as
 *    a plain picture underneath until the canvas has drawn, so there is never a blank moment.
 *  - Phones, tablets and reduced motion: `children`, the same scene as still layers (HeroArt). Nothing
 *    there moves with scroll, and no frames are downloaded.
 */
export function HeroStage({ children }: { children: ReactNode }) {
  const { pinned } = useStory();
  return (
    <>
      <StreetGone>
        <picture>
          {/* A frame covers the window, so it can be drawn wider than the window: `sizes` says how wide. */}
          <source media={WIDE_QUERY} srcSet={frameSrcSet("wide", 0)} sizes="max(100vw, 200vh)" />
          <source media={PINNED_QUERY} srcSet={frameSrcSet("tall", 0)} sizes="max(100vw, 160vh)" />
          <img src={NOTHING} alt="" fetchPriority="high" className="nk-frame-poster absolute inset-0 size-full object-cover object-[50%_76.8%]" />
        </picture>
        {pinned && <StoryCanvas />}
        {pinned && <DriftingPetals />}
      </StreetGone>
      {/* On the server this is always here; CSS keeps it unseen on desktop until React takes it out. */}
      {!pinned && <div className="nk-still-art absolute inset-0">{children}</div>}
    </>
  );
}
