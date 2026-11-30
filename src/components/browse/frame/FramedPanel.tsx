import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

/**
 * The ornate frame for any size and shape: the title detail view, a
 * trailer player, a featured panel. The 2:3 card frame (`OrnateFrame`) is
 * one stretched drawing, so it only fits poster-shaped cards; this one is
 * built so it never distorts:
 *
 * - the edge is a bevelled gold ring (a gradient behind 2px of padding),
 * - the bead band is a dotted border a few pixels inside it,
 * - the corner phools are the same drawing the cards use (`#nk-frame-corner`
 *   from `FrameSprite`, which the browse layout renders once), at a fixed
 *   size in each corner, so they stay crisp at any panel size.
 *
 * Use it for one key surface per page; gold is an accent (CLAUDE.md).
 */

type FramedPanelProps<T extends ElementType> = {
  /** The element to render, e.g. "section" or "article". Defaults to "div". */
  as?: T;
  /** "night" = midnight-blue fill (default); "maroon" = a deep maroon fill. */
  tone?: "night" | "maroon";
  /** Soft gold glow around the panel, for the one main surface on a page. */
  glow?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

const FILL = {
  night: "bg-surface",
  maroon: "bg-[linear-gradient(160deg,#3d1026,#1c1030_55%,#0d1226)]",
} as const;

// Mirror transforms for the four corners (the drawing is the top-left one).
const CORNERS = [
  { pos: "top-0 left-0", flip: "" },
  { pos: "top-0 right-0", flip: "-scale-x-100" },
  { pos: "bottom-0 left-0", flip: "-scale-y-100" },
  { pos: "right-0 bottom-0", flip: "-scale-100" },
] as const;

export function FramedPanel<T extends ElementType = "div">({
  as,
  tone = "night",
  glow = false,
  className = "",
  children,
  ...rest
}: FramedPanelProps<T>) {
  const Tag: ElementType = as ?? "div";
  return (
    <Tag
      {...rest}
      className={`relative rounded-2xl bg-[linear-gradient(135deg,#f8e2a0,#e6b450_45%,#8a5a1c)] p-[2px] ${
        glow ? "shadow-[0_0_48px_-8px_rgb(230_180_80/0.35),0_30px_60px_-20px_rgb(0_0_0/0.8)]" : "shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)]"
      } ${className}`}
    >
      <div className={`relative h-full rounded-[calc(1rem-2px)] ${FILL[tone]}`}>
        {/* Bead band and corner phools: decoration only. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-[5px] rounded-xl border-2 border-dotted border-gold-soft/60" />
        {CORNERS.map(({ pos, flip }) => (
          <svg key={pos} aria-hidden="true" focusable="false" viewBox="0 0 56 56" className={`pointer-events-none absolute size-11 sm:size-14 ${pos} ${flip}`}>
            <use href="#nk-frame-corner" />
          </svg>
        ))}
        <div className="relative h-full">{children}</div>
      </div>
    </Tag>
  );
}
