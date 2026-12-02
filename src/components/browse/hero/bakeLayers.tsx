import type { ReactNode } from "react";
import { FarRooftopsLayer, MistLayer } from "./AtmosphereLayers";
import { CloudsLayer, HazeLayer, KitesLayer, MountainsLayer, SkyLayer, SunLayer } from "./BackLayers";
import { CinemaHallLayer } from "./CinemaHall";
import { TreesLayer } from "./FrontLayers";
import { NightLightsLayer } from "./NightLights";
import { ChaiStallLayer, StreetLayer, TruckLayer } from "./StreetLayers";
import { StringLightsLayer, TownLayer } from "./TownLayers";

/**
 * The scene's planes, as pictures. Drawing the vector scene live made the
 * browser re-paint a dozen full-screen SVG planes while they scaled and
 * moved (blurs, glows and all), which is what made scrolling lag. So each
 * plane is drawn once into a WebP picture (scripts/bake-hero.mjs, which
 * opens /dev-bake/<name>) and the page only moves those pictures. Moving a
 * finished picture is something the graphics chip does for free.
 *
 * `box` is the part of the 1600 x 900 scene to capture [x, y, width, height]
 * (a little extra where a plane is drawn past the frame), and `scale` is
 * pixels per scene unit. The page puts each picture back at the same spot
 * with the same box (see ScenePictures), so every plane lines up.
 */
export type BakeLayer = { name: string; box: [number, number, number, number]; scale: number; node: ReactNode };

/** Everything that moves together as "the town": roofs, cinema, street, stall, truck. */
function TownStack() {
  return (
    <>
      <FarRooftopsLayer />
      <TreesLayer />
      <TownLayer />
      <CinemaHallLayer />
      <StringLightsLayer />
      <StreetLayer />
      <g transform="translate(600 0)"><ChaiStallLayer /></g>
      <g transform="translate(1554 0) scale(-1 1)"><TruckLayer /></g>
    </>
  );
}

export const BAKE_LAYERS: BakeLayer[] = [
  { name: "sky", box: [0, 0, 1600, 900], scale: 1.25, node: <><SkyLayer /><CloudsLayer /><KitesLayer /></> },
  // Rays are drawn up past the top of the frame.
  { name: "sun", box: [0, -120, 1600, 1020], scale: 1.25, node: <SunLayer /> },
  { name: "mountains", box: [0, 0, 1600, 900], scale: 1.25, node: <><MountainsLayer /><HazeLayer /></> },
  { name: "town", box: [0, 0, 1600, 900], scale: 1.5, node: <TownStack /> },
  // The cinema's front, sharper: the camera ends its push-in here.
  { name: "cinema", box: [560, 440, 480, 360], scale: 4, node: <TownStack /> },
  // Low mist over the street, drawn wider than the frame.
  { name: "mist", box: [-40, 660, 1680, 160], scale: 2, node: <MistLayer /> },
  { name: "night", box: [0, 0, 1600, 900], scale: 1.5, node: <NightLightsLayer marqueeBulbs={false} /> },
  { name: "night-cinema", box: [560, 440, 480, 360], scale: 3, node: <NightLightsLayer marqueeBulbs={false} /> },
];
