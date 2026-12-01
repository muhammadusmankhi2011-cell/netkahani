"use client";

import { useEffect, useRef, useState } from "react";
import type { SceneId } from "@/lib/genres";
import type { SceneLayer } from "../scene/scene-kit";
import { ChapterPlane } from "./ChapterMotion";

/**
 * A chapter's scene, loaded when the chapter comes within about a screen of
 * view. Inline, the six scenes made the home page's HTML about 1.7 MB
 * (Next sends server markup twice: as HTML and as hydration data), which
 * kept a throttled phone busy for over a second. As separate chunks they
 * load only when needed and are cached by the browser after that.
 * Until it arrives the stage shows the page's own midnight; the scene then
 * fades in (opacity only). Without JavaScript the chapter has no picture,
 * which is fine: the scene is decoration.
 */
const LOADERS: Record<SceneId, () => Promise<SceneLayer[]>> = {
  "truck-highway": () => import("../scene/TruckHighwayScene").then((m) => m.TRUCK_HIGHWAY),
  "chai-dhaba": () => import("../scene/ChaiDhabaScene").then((m) => m.CHAI_DHABA),
  "cinema-hall": () => import("../scene/CinemaHallScene").then((m) => m.CINEMA_HALL),
  "rooftop-kites": () => import("../scene/RooftopKitesScene").then((m) => m.ROOFTOP_KITES),
  "rain-neon": () => import("../scene/RainNeonScene").then((m) => m.RAIN_NEON),
  "mountains-dawn": () => import("../scene/MountainsDawnScene").then((m) => m.MOUNTAINS_DAWN),
};

export function ChapterArt({ scene }: { scene: SceneId }) {
  const ref = useRef<HTMLDivElement>(null);
  const [layers, setLayers] = useState<SceneLayer[] | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        LOADERS[scene]().then((loaded) => {
          if (!cancelled) setLayers(loaded);
        });
      },
      { rootMargin: "900px 0px" },
    );
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [scene]);

  return (
    <div ref={ref} className="absolute inset-0">
      {layers && (
        <div className="absolute inset-0 animate-in duration-700 fade-in">
          {layers.map((layer, i) => (
            <ChapterPlane key={i} depth={layer.depth} move={layer.move}>
              {layer.art}
            </ChapterPlane>
          ))}
        </div>
      )}
    </div>
  );
}
