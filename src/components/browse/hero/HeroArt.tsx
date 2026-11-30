import type { ReactNode } from "react";
import { FarRooftopsLayer, MistLayer } from "./AtmosphereLayers";
import { CloudsLayer, HazeLayer, KitesLayer, MountainsLayer, SkyLayer, SunLayer } from "./BackLayers";
import { CinemaHallLayer } from "./CinemaHall";
import { DriftingPetals } from "./DriftingPetals";
import { ForegroundLayer } from "./ForegroundLayer";
import { LanternsLayer, PetalsLayer, PillarsLayer, TreesLayer } from "./FrontLayers";
import { HeroDefs } from "./HeroDefs";
import { NightLightsLayer } from "./NightLights";
import { ParallaxLayer, ScrollGlow, ScrollVeil } from "./HeroParallax";
import { SceneSvg } from "./SceneSvg";
import { ChaiStallLayer, StreetLayer, TruckLayer } from "./StreetLayers";
import { StringLightsLayer, TownLayer } from "./TownLayers";

/**
 * The illustrated dusk scene as planes, back to front. `shift` = how far a
 * plane travels (% of hero height) as the hero scrolls away: far planes lag,
 * near planes run ahead, which reads as depth. The town, cinema, street and
 * its reflection share one plane so the reflection stays under the cinema.
 * The sun's plane lags more than the town's, so on scroll the sun sinks
 * behind the rooftops. The pillars are the frame and stay put.
 *
 * `shade` is slotted in after the town and before the pillars, lanterns and
 * foreground: the text shade darkens the sky behind the headline but never
 * the frame, the lanterns or the parapet, so the left third stays crisp.
 *
 * Night falls on scroll: the veil darkens everything, then the night-lights
 * plane (same shift as the town, so it lines up) fades in above it.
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
        <SceneSvg><SkyLayer /><CloudsLayer /><KitesLayer /></SceneSvg>
      </ParallaxLayer>
      <ParallaxLayer shift={44}>
        <SceneSvg><SunLayer /></SceneSvg>
      </ParallaxLayer>
      <ParallaxLayer shift={32}>
        <SceneSvg><MountainsLayer /><HazeLayer /></SceneSvg>
      </ParallaxLayer>
      <ParallaxLayer shift={16}>
        <SceneSvg>
          <FarRooftopsLayer /><TreesLayer /><TownLayer /><CinemaHallLayer /><StringLightsLayer />
          <StreetLayer />
          {/* Chai stall on the right, where its bulb glows beside the sun;
              the truck parks on the left facing the cinema, big enough to
              read under the headline shade. */}
          <g transform="translate(600 0)"><ChaiStallLayer /></g>
          <g transform="translate(1554 0) scale(-1 1)"><TruckLayer /></g>
        </SceneSvg>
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
      <ScrollVeil />
      <ParallaxLayer shift={16}>
        <ScrollGlow>
          <SceneSvg><NightLightsLayer /></SceneSvg>
        </ScrollGlow>
      </ParallaxLayer>
      {/* Film grain over everything: one static tile, no blend mode, so it
          costs nothing per frame. It softens the vector edges toward paint. */}
      <div className="nk-grain pointer-events-none absolute inset-0" />
    </>
  );
}
