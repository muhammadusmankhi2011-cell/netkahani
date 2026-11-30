import { CloudsLayer, HazeLayer, MountainsLayer, SkyLayer, SkylineLayer, SunLayer } from "./BackLayers";
import { DriftingPetals } from "./DriftingPetals";
import { ForegroundLayer } from "./ForegroundLayer";
import { LanternsLayer, PetalsLayer, PillarsLayer, PoolLayer, TreesLayer, WallLayer } from "./FrontLayers";
import { HeroDefs } from "./HeroDefs";
import { ParallaxLayer } from "./HeroParallax";
import { SceneSvg } from "./SceneSvg";

/**
 * The illustrated dusk scene as planes, back to front. `shift` = how far a
 * plane travels (% of hero height) as the hero scrolls away: far planes lag,
 * near planes run ahead, which reads as depth. The hall, wall and pool share
 * one plane so the reflection stays under the hall. The pillars are the
 * frame and stay put.
 */
export function HeroArt() {
  return (
    <>
      {/* Gradients and shapes used by every plane. Hidden but not display:none,
          which would stop browsers resolving the url(#…) references. */}
      <svg aria-hidden="true" focusable="false" className="absolute size-0">
        <HeroDefs />
      </svg>
      <ParallaxLayer shift={50}>
        <SceneSvg><SkyLayer /><CloudsLayer /></SceneSvg>
      </ParallaxLayer>
      <ParallaxLayer shift={44}>
        <SceneSvg><SunLayer /></SceneSvg>
      </ParallaxLayer>
      <ParallaxLayer shift={32}>
        <SceneSvg><MountainsLayer /><HazeLayer /></SceneSvg>
      </ParallaxLayer>
      <ParallaxLayer shift={16}>
        <SceneSvg><SkylineLayer /><TreesLayer /><WallLayer /><PoolLayer /></SceneSvg>
      </ParallaxLayer>
      <ParallaxLayer shift={0}>
        <PillarsLayer />
      </ParallaxLayer>
      <ParallaxLayer shift={-8}>
        <SceneSvg><LanternsLayer /><PetalsLayer /></SceneSvg>
      </ParallaxLayer>
      <ParallaxLayer shift={-16}>
        <SceneSvg><ForegroundLayer /></SceneSvg>
      </ParallaxLayer>
      <ParallaxLayer shift={-26}>
        <DriftingPetals />
      </ParallaxLayer>
    </>
  );
}
