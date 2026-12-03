import type { ReactNode } from "react";
import { BAKE_LAYERS } from "./bakeLayers";
import { DriftingPetals } from "./DriftingPetals";
import { ForegroundLayer } from "./ForegroundLayer";
import { LanternsLayer, PillarsLayer } from "./FrontLayers";
import { HeroDefs } from "./HeroDefs";
import { SceneSvg } from "./SceneSvg";
import { CameraPlane } from "../story/CameraPlane";
import { SceneBox } from "../story/SceneBox";
import { ScenePicture } from "../story/ScenePicture";
import { CameraFade, DuskOnly, MarqueeBulbs, NightFade, NightVeil, StreetGone } from "../story/StoryEffects";

/**
 * The illustrated dusk street: baked pictures of the scene's planes, back to
 * front. Two jobs: it is the still scene on phones and with reduced motion,
 * and it is what `npm run frames` photographs to make the desktop's frame
 * sequence (so after changing the art, run that again). Each plane rides the camera (CameraPlane) by its own depth. Far planes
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
const picture = (name: string) => <ScenePicture {...layer(name)} />;

/**
 * The same plane drawn straight from its vector artwork. Only the frame builder asks for this: it is
 * far too slow to scroll live, but a frame photographed from it stays sharp however far the camera has
 * walked in, where the saved picture would be stretched and soft.
 */
const drawing = (name: string) => {
  const { box, node } = BAKE_LAYERS.find((l) => l.name === name)!;
  const [x, y, w, h] = box;
  return (
    <svg
      viewBox={box.join(" ")}
      preserveAspectRatio="none"
      className="pointer-events-none absolute"
      style={{ left: `${(x / 1600) * 100}%`, top: `${(y / 900) * 100}%`, width: `${(w / 1600) * 100}%`, height: `${(h / 900) * 100}%` }}
    >
      {node}
    </svg>
  );
};

// How far each plane grows by the end of the push-in, and how much of the door's rise it follows.
const CAMERA = {
  backdrop: { zoom: 1.3, lift: 0.2 },
  town: { zoom: 10, lift: 1 },
  pillars: { zoom: 3, lift: 0.4 },
  lanterns: { zoom: 4.5, lift: 0.5 },
  leaves: { zoom: 6, lift: 0.5 },
  petals: { zoom: 2, lift: 0.3 },
} as const;

export function HeroArt({ shade, vector = false }: { shade?: ReactNode; vector?: boolean }) {
  const art = vector ? drawing : picture;
  return (
    <>
      {/* Gradients used by the live frame pieces (lanterns, leaves). Hidden but
          not display:none, which would stop browsers resolving url(#…). */}
      <svg aria-hidden="true" focusable="false" className="absolute size-0">
        <HeroDefs />
      </svg>
      <StreetGone>
        <CameraPlane {...CAMERA.backdrop}>
          <SceneBox>{art("backdrop")}</SceneBox>
        </CameraPlane>
        <CameraPlane {...CAMERA.town}>
          <SceneBox>
            <CameraFade from={0.55} to={0.65} out>{art("town")}</CameraFade>
            <CameraFade from={0.4} to={0.48}>{art("cinema")}</CameraFade>
          </SceneBox>
        </CameraPlane>
        {shade && <DuskOnly>{shade}</DuskOnly>}
        <CameraPlane {...CAMERA.pillars}><PillarsLayer /></CameraPlane>
        <CameraPlane {...CAMERA.lanterns} className="nk-q-mid">
          <SceneBox>{art("mist")}</SceneBox>
          <SceneSvg><LanternsLayer /></SceneSvg>
        </CameraPlane>
        <CameraPlane {...CAMERA.leaves} className="nk-q-high"><ForegroundLayer /></CameraPlane>
        <CameraPlane {...CAMERA.petals} className="nk-q-high"><DriftingPetals /></CameraPlane>
        <NightVeil />
        {/* Above the veil, so the lights brighten while the sky darkens. */}
        <CameraPlane {...CAMERA.town}>
          <SceneBox>
            <NightFade>
              <CameraFade from={0.55} to={0.65} out>{art("night")}</CameraFade>
              <CameraFade from={0.4} to={0.48}>{art("night-cinema")}</CameraFade>
            </NightFade>
            <MarqueeBulbs />
          </SceneBox>
        </CameraPlane>
      </StreetGone>
    </>
  );
}
