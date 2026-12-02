import type { ReactNode } from "react";

/**
 * The 1600 x 900 scene, sized like background-size: cover and resting on the
 * bottom edge of its box (so the cinema and the street always stay in view
 * and the sky is cropped first). It needs an ancestor with
 * `container-type: size`: cqw and cqh are % of that box. Everything inside
 * is positioned in plain percentages of the scene.
 */
export function SceneBox({ children }: { children: ReactNode }) {
  return (
    <div className="absolute bottom-0 left-1/2 aspect-video -translate-x-1/2" style={{ width: "max(100cqw, calc(100cqh * 16 / 9))" }}>
      {children}
    </div>
  );
}
