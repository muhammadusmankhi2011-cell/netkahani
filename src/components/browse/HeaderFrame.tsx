import type { ReactNode } from "react";
import { MOODS, type MoodId } from "@/lib/art";

export type HeaderFrameProps = {
  title: string;
  /** One short line under the title, in the product's own voice. */
  description?: ReactNode;
  /** The mood decides where the words stand (left, centre or right); the picture itself arrives as `art`. */
  mood: MoodId;
  /** The picture behind the words (SceneBackdrop on the server, MoodFallback where only client code runs). */
  art: ReactNode;
  /** "tall" for section pages; "short" where the content must come up fast (search). */
  size?: "tall" | "short";
  /** Controls under the words: tabs, sort, a search field. */
  children?: ReactNode;
  headingId?: string;
  /** An id on the <header>, for links and the side rail. */
  id?: string;
};

/**
 * The shape of the page header: the art (a graded backdrop) fading into midnight, a big serif
 * title, a line of copy and an optional row of controls. The words arrive
 * once on load, title first (CSS `rise`, nothing on scroll). The scene is
 * decoration: hidden from assistive tech, no motion.
 */
export function HeaderFrame({ title, description, mood, art, size = "tall", children, headingId, id }: HeaderFrameProps) {
  const align = MOODS[mood].align;
  const place = align === "right" ? "ml-auto text-right" : align === "center" ? "mx-auto text-center" : "";
  return (
    <header
      id={id}
      data-rail={id}
      // --art-h: the scene's height on phones, where SceneStill keeps the
      // scene's own shape and slides it to its subject (globals.css,
      // .nk-scene-frame). It matches the header's minimum height.
      // On phones the scene is a band across the top (--art-h tall) and the
      // words sit below it on midnight, so painted signs in the art never
      // land behind the text. From 640px the scene fills the header.
      className={`relative isolate flex flex-col justify-end overflow-hidden ${
        size === "tall"
          ? "min-h-[clamp(340px,56svh,540px)] [--art-h:15rem] sm:[--art-h:clamp(340px,56svh,540px)]"
          : "min-h-[clamp(260px,38svh,380px)] [--art-h:10rem] sm:[--art-h:clamp(260px,38svh,380px)]"
      }`}
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-(--art-h) overflow-hidden sm:inset-0 sm:h-auto">
        {art}
        {/* Midnight rises from the bottom and gathers in the lower-left
            corner behind the words (keeps text above 4.5:1 on any scene). */}
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-b from-transparent via-midnight/80 via-60% to-midnight" />
        <div className={`absolute inset-0 ${align === "right" ? "bg-[radial-gradient(ellipse_70%_90%_at_100%_100%,rgb(11_16_32/0.9),rgb(11_16_32/0.55)_50%,transparent_80%)]" : align === "center" ? "bg-[radial-gradient(ellipse_80%_80%_at_50%_100%,rgb(11_16_32/0.9),rgb(11_16_32/0.5)_55%,transparent_85%)]" : "bg-[radial-gradient(ellipse_70%_90%_at_0%_100%,rgb(11_16_32/0.9),rgb(11_16_32/0.55)_50%,transparent_80%)]"}`} />
        <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-midnight/70 to-transparent" />
      </div>
      {/* nk-hdr-words: as the header scrolls away the words rise and fade a little ahead of it (scroll-driven CSS). */}
      <div className={`nk-hdr-words gutter pb-8 md:pb-10 ${size === "tall" ? "pt-56 sm:pt-28" : "pt-36 sm:pt-28"}`}>
        <h1
          id={headingId}
          className={`animate-rise font-display text-hero font-semibold tracking-[-0.02em] text-balance text-ink ${place}`}
        >
          {title}
        </h1>
        {description && (
          <p className={`mt-3 max-w-xl animate-rise text-lg leading-relaxed text-pretty text-ink/85 [animation-delay:90ms] ${place}`}>{description}</p>
        )}
        {children && <div className={`mt-6 animate-rise [animation-delay:180ms] ${align === "right" ? "flex justify-end" : align === "center" ? "flex justify-center" : ""}`}>{children}</div>}
      </div>
    </header>
  );
}
