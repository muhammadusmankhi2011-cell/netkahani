import type { ReactNode } from "react";
import { BAKE_LAYERS } from "./bakeLayers";
import { DriftingPetals } from "./DriftingPetals";
import { ForegroundLayer } from "./ForegroundLayer";
import { LanternsLayer, PetalsLayer, PillarsLayer } from "./FrontLayers";
import { HeroDefs } from "./HeroDefs";
import { SceneSvg } from "./SceneSvg";
import { CameraPlane } from "../story/CameraPlane";
import { SceneBox } from "../story/SceneBox";
import { ScenePicture } from "../story/ScenePicture";
import { CameraFade, DuskOnly, MarqueeBulbs, NightFade, NightVeil, StreetGone } from "../story/StoryEffects";

/**
 * The illustrated dusk street: baked pictures of the scene's planes, back to
 * front, each riding the camera (CameraPlane) by its own depth. Far planes
 * (sky, sun, hills) barely move; the town, the cinema and the street rush
 * past; the frame (pillars, lanterns, leaves) flies by fastest. The art box
 * must be a size container (see Hero). The town and the cinema are the same
 * drawing at two sharpnesses: the sharper crop takes over as the camera
 * closes in on the door (CameraFade).
 *
 * `shade` darkens the sky behind the headline; it sits above the town but
 * below the frame, so the pillars and lanterns stay crisp.
 */
const layer = (name: string) => {
  const spec = BAKE_LAYERS.find((l) => l.name === name);
  if (!spec) throw new Error(`No baked layer called ${name}`);
  return { name, box: spec.box, width: spec.box[2] * spec.scale, height: spec.box[3] * spec.scale };
};
const picture = (name: string, priority = false) => <ScenePicture {...layer(name)} priority={priority} />;

// How far each plane grows by the end of the push-in, and how much of the door's rise it follows.
const CAMERA = {
  sky: { zoom: 1.12, lift: 0.1 },
  sun: { zoom: 1.2, lift: 0.14 },
  hills: { zoom: 1.6, lift: 0.3 },
  town: { zoom: 10, lift: 1 },
  pillars: { zoom: 3, lift: 0.4 },
  lanterns: { zoom: 4.5, lift: 0.5 },
  leaves: { zoom: 6, lift: 0.5 },
  petals: { zoom: 2, lift: 0.3 },
} as const;

export function HeroArt({ shade }: { shade?: ReactNode }) {
  return (
    <>
      {/* Gradients used by the live frame pieces (lanterns, leaves). Hidden but
          not display:none, which would stop browsers resolving url(#…). */}
      <svg aria-hidden="true" focusable="false" className="absolute size-0">
        <HeroDefs />
      </svg>
      <StreetGone>
        <CameraPlane {...CAMERA.sky}><SceneBox>{picture("sky", true)}</SceneBox></CameraPlane>
        <CameraPlane {...CAMERA.sun}><SceneBox>{picture("sun", true)}</SceneBox></CameraPlane>
        <CameraPlane {...CAMERA.hills}><SceneBox>{picture("mountains")}</SceneBox></CameraPlane>
        <CameraPlane {...CAMERA.town}>
          <SceneBox>
            <CameraFade from={0.55} to={0.65} out>{picture("town", true)}</CameraFade>
            <CameraFade from={0.4} to={0.48}>{picture("cinema")}</CameraFade>
          </SceneBox>
        </CameraPlane>
        {shade && <DuskOnly>{shade}</DuskOnly>}
        <CameraPlane {...CAMERA.pillars}><PillarsLayer /></CameraPlane>
        <CameraPlane {...CAMERA.lanterns}>
          <SceneBox>{picture("mist")}</SceneBox>
          <SceneSvg><LanternsLayer /><PetalsLayer /></SceneSvg>
        </CameraPlane>
        <CameraPlane {...CAMERA.leaves}><ForegroundLayer /></CameraPlane>
        <CameraPlane {...CAMERA.petals}><DriftingPetals /></CameraPlane>
        <NightVeil />
        {/* Above the veil, so the lights brighten while the sky darkens. */}
        <CameraPlane {...CAMERA.town}>
          <SceneBox>
            <NightFade>
              <CameraFade from={0.55} to={0.65} out>{picture("night")}</CameraFade>
              <CameraFade from={0.4} to={0.48}>{picture("night-cinema")}</CameraFade>
            </NightFade>
            <MarqueeBulbs />
          </SceneBox>
        </CameraPlane>
      </StreetGone>
      {/* Film grain: one static tile, no blend mode, so it costs nothing per frame. */}
      <div className="nk-grain pointer-events-none absolute inset-0" />
    </>
  );
}
