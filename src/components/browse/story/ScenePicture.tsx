import Image from "next/image";
import type { BakeLayer } from "../hero/bakeLayers";

/**
 * A baked plane of the street (see hero/bakeLayers.tsx), put back exactly
 * where it was drawn: `box` is the slice of the 1600 x 900 scene it shows,
 * so its position and size are plain percentages of the scene box.
 *
 * `unoptimized`: these WebP files were already sized and compressed by the
 * bake script, and the image optimizer would only re-encode them.
 */
export function ScenePicture({ name, box, width, height }: { name: string; box: BakeLayer["box"]; width: number; height: number }) {
  const [x, y, w, h] = box;
  return (
    <Image
      unoptimized
      src={`/art/hero/${name}.webp`}
      alt=""
      width={width}
      height={height}
      // Lazy: on desktop these are hidden at first (the frames replace them), and a hidden lazy picture
      // is never downloaded. Where they show, they are on screen at once, so they load at once.
      loading="lazy"
      draggable={false}
      className="pointer-events-none absolute max-w-none select-none"
      style={{ left: `${(x / 1600) * 100}%`, top: `${(y / 900) * 100}%`, width: `${(w / 1600) * 100}%`, height: `${(h / 900) * 100}%` }}
    />
  );
}
