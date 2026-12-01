import type { CSSProperties, ReactNode } from "react";
import type { SceneId } from "@/lib/genres";
import { CHAI_DHABA } from "./ChaiDhabaScene";
import { CINEMA_HALL } from "./CinemaHallScene";
import { MountainsDawnArt } from "./MountainsDawnArt";
import { RAIN_NEON } from "./RainNeonScene";
import { ROOFTOP_KITES } from "./RooftopKitesScene";
import type { SceneLayer } from "./scene-kit";
import { TRUCK_HIGHWAY } from "./TruckHighwayScene";

/** Every genre scene as its layers, back to front (see scene-kit.tsx). */
export const SCENES: Record<SceneId, SceneLayer[]> = {
  // The first scene was drawn as one picture; it moves as a single plane.
  "mountains-dawn": [{ depth: 14, art: <MountainsDawnArt />, move: { scale: [1.14, 1] } }],
  "truck-highway": TRUCK_HIGHWAY,
  "chai-dhaba": CHAI_DHABA,
  "cinema-hall": CINEMA_HALL,
  "rooftop-kites": ROOFTOP_KITES,
  "rain-neon": RAIN_NEON,
};

/**
 * Where each scene's subject sits, as a share of its width (0 to 1). Phones
 * show the scene at its full aspect and slide it so this point is in view
 * (the truck is on the right, the cinema screen in the middle). The
 * .nk-scene-frame rule in globals.css clamps the slide so no edge shows.
 */
export const SCENE_FOCUS: Record<SceneId, number> = {
  "mountains-dawn": 0.5,
  "truck-highway": 0.75,
  "chai-dhaba": 0.66,
  "cinema-hall": 0.55,
  "rooftop-kites": 0.62,
  "rain-neon": 0.6,
};

/**
 * The box the planes are drawn into. Phones (under 640px): the scene at its
 * full aspect, as tall as --art-h, slid to the focus point. Wider screens:
 * fills the box and the planes crop like background-size: cover.
 */
export function SceneFrame({ scene, children }: { scene: SceneId; children: ReactNode }) {
  return (
    <div
      style={{ "--focus": SCENE_FOCUS[scene] } as CSSProperties}
      className="nk-scene-frame"
    >
      {children}
    </div>
  );
}

/** A scene standing still: its layers stacked (genre page headers). */
export function SceneStill({ scene }: { scene: SceneId }) {
  return (
    <SceneFrame scene={scene}>
      {SCENES[scene].map((layer, i) => (
        <div key={i} className="absolute inset-0">
          {layer.art}
        </div>
      ))}
    </SceneFrame>
  );
}
