import { BrandMark } from "@/components/layout/BrandMark";

/**
 * About NetKahani, at the end of the journey. Laid out as a quiet two-column
 * note (mark and words), unlike every row above it.
 */
export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-heading" className="nk-reveal gutter mt-20 scroll-mt-24 md:mt-28">
      <div className="mx-auto grid max-w-5xl gap-8 rounded-3xl border border-ink/10 bg-surface/60 p-6 sm:p-10 md:grid-cols-[auto_1fr] md:gap-12">
        <BrandMark className="h-24 w-auto md:h-32" />
        <div>
          <h2 id="about-heading" className="font-display text-section font-semibold text-ink">About NetKahani</h2>
          <p className="mt-4 leading-relaxed text-pretty text-ink/90">
            Kahani means “story” in Urdu. NetKahani is a place to find your next one: browse what’s trending, what’s opening soon and
            what people rate highest, then watch the official trailer before you decide.
          </p>
          <p className="mt-3 leading-relaxed text-pretty text-ink-muted">
            It’s trailers only. Films and their details come from TMDB, and every trailer plays from its official YouTube upload. The
            scenes along the way (the truck on the highway, the chai dhaba, the old cinema) are original drawings made for this site.
          </p>
        </div>
      </div>
    </section>
  );
}
