/**
 * Shades that keep the headline readable. They sit inside the scene, above the
 * sky and town but below the frame, lanterns and foreground (see HeroArt),
 * so they darken only what is behind the words.
 */
export function HeroShades() {
  return (
    <>
      {/* Phones/tablets: the street fades to midnight where the text begins.
          -bottom-px: the block's height is fractional, so the fade reaches
          one pixel past it to hide the seam. */}
      <div className="absolute inset-x-0 -bottom-px h-2/5 bg-linear-to-b from-transparent via-midnight/80 via-70% to-midnight lg:hidden" />
      {/* Desktop: an oval shade centred on the text block, not a full-height
          band, so the left lantern, pillar and parapet stay clear. Keeps
          body text above 4.5:1 over the rose and coral sky. */}
      <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_54%_58%_at_18%_50%,rgb(11_16_32/0.9),rgb(11_16_32/0.72)_45%,transparent)] lg:block" />
    </>
  );
}
