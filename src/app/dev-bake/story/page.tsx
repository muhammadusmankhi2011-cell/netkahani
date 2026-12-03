import { notFound } from "next/navigation";
import { HeroArt } from "@/components/browse/hero/HeroArt";
import { HeroShades } from "@/components/browse/hero/HeroShades";
import { StoryTrack } from "@/components/browse/story/StoryTrack";

/**
 * Build tool, not a page: the street with its camera, lights and shades, and none of the words or
 * buttons. scripts/frames.mjs scrolls it and photographs one picture per camera position.
 * It only exists while developing (production builds answer 404).
 */
export default function StoryBakePage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <StoryTrack labelledBy="bake-title" className="relative isolate overflow-hidden lg:h-svh">
      <h1 id="bake-title" className="sr-only">Frame builder</h1>
      <div data-bake-stage aria-hidden="true" className="absolute inset-0 overflow-hidden [container-type:size]">
        {/* NK_BAKE_ART=pictures photographs the saved WebP planes instead, to compare the two. */}
        <HeroArt shade={<HeroShades />} vector={process.env.NK_BAKE_ART !== "pictures"} />
      </div>
    </StoryTrack>
  );
}
