import { MountainsLayer, SkyLayer, SkylineLayer, SunLayer } from "./BackLayers";
import { LanternsLayer, PetalsLayer, PillarsLayer, PoolLayer, TreesLayer, WallLayer } from "./FrontLayers";
import { HeroDefs } from "./HeroDefs";

/**
 * The illustrated dusk scene, back to front. "slice" makes it cover the hero
 * like background-size: cover; xMidYMax keeps the hall and pool in view and
 * crops the sky first on tall phone screens.
 */
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <HeroDefs />
      <SkyLayer />
      <SunLayer />
      <MountainsLayer />
      <SkylineLayer />
      <TreesLayer />
      <WallLayer />
      <PoolLayer />
      <PillarsLayer />
      <LanternsLayer />
      <PetalsLayer />
    </svg>
  );
}
