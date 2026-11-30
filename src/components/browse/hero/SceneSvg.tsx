import type { ReactNode } from "react";

/**
 * One full-size plane of the hero scene. Every plane shares the same viewBox
 * and cropping, so they line up exactly while each moves on its own.
 * "slice" covers the box like background-size: cover; xMidYMax keeps the
 * hall and pool in view and crops the sky first on tall screens.
 * overflow is visible so planes can be drawn past the frame edges (they
 * move on scroll); the hero section clips them.
 */
export function SceneSvg({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMax slice"
      overflow="visible"
      aria-hidden="true"
      focusable="false"
      className="absolute inset-0 size-full"
    >
      {children}
    </svg>
  );
}
