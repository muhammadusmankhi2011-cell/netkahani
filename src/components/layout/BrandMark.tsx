import type { SVGProps } from "react";

/**
 * The NetKahani mark: the hero's cinema in miniature, a tower over a flat
 * facade, a marquee band and a lit door. Flat-topped on purpose (the old
 * arch read as a mosque doorway). Pure shapes (no text), so it stays crisp
 * at favicon size and never depends on a font loading.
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
        d="M3 39V15H9V6H23V15H29V39Z"
        fill="#7A1630"
        stroke="#E6B450"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect x="7" y="18" width="18" height="4" rx="1" fill="#F3D58A" />
      <path
        className="transition-opacity duration-300 ease-(--ease-out-soft)"
        d="M11 39V27H21V39Z"
        fill="url(#nk-mark-door)"
      />
    </svg>
  );
}
