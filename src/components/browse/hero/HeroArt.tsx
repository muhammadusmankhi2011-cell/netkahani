import type { ReactNode } from "react";
import { BackTreesLayer, MistLayer } from "./AtmosphereLayers";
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
 *
 * `shade` is slotted in after the hall and before the pillars, lanterns and
 * foreground: the text shade darkens the sky behind the headline but never
 * the frame, the lanterns or the balustrade, so the left third stays crisp.
 */
export function HeroArt({ shade }: { shade?: ReactNode }) {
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
        <SceneSvg><BackTreesLayer /><SkylineLayer /><TreesLayer /><WallLayer /><PoolLayer /></SceneSvg>
      </ParallaxLayer>
      {shade}
      <ParallaxLayer shift={0}>
        <PillarsLayer />
      </ParallaxLayer>
      <ParallaxLayer shift={-8}>
        <SceneSvg><MistLayer /><LanternsLayer /><PetalsLayer /></SceneSvg>
      </ParallaxLayer>
      <ParallaxLayer shift={-16}>
        <ForegroundLayer />
      </ParallaxLayer>
      <ParallaxLayer shift={-26}>
        <DriftingPetals />
      </ParallaxLayer>
      {/* Film grain over everything: one static tile, no blend mode, so it
          costs nothing per frame. It softens the vector edges toward paint. */}
      <div className="nk-grain pointer-events-none absolute inset-0" />
    </>
  );
}
