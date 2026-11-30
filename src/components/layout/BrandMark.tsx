import type { SVGProps } from "react";

/**
 * The NetKahani mark: a Mughal arch with a lit doorway, the same doorway that
 * glows at the centre of the hero scene. Pure shapes (no text), so it stays
 * crisp at favicon size and never depends on a font loading.
 */
export function BrandMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 40" fill="none" aria-hidden="true" focusable="false" {...props}>
      <defs>
        <linearGradient id="nk-mark-door" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F3D58A" />
          <stop offset="1" stopColor="#E6B450" />
        </linearGradient>
      </defs>
      <path
        d="M3 39V17C3 9.5 9.5 4.5 16 1.5C22.5 4.5 29 9.5 29 17V39Z"
        fill="#7A1630"
        stroke="#E6B450"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        className="transition-opacity duration-300 ease-(--ease-out-soft)"
        d="M10 39V25C10 20.5 12.8 18 16 16.2C19.2 18 22 20.5 22 25V39Z"
        fill="url(#nk-mark-door)"
      />
    </svg>
  );
}
