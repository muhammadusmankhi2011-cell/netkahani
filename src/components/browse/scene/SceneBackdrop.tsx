import Image from "next/image";
import { MOODS, artUrl, type MoodId } from "@/lib/art";
import { getArtPool, pickBackdrop } from "@/lib/art-pool";
import { Accent } from "./Accents";

/**
 * The picture behind a page header, a home room or a genre tile: a real
 * movie backdrop painted into one of our moods (lib/art.ts, graded on the
 * server with grain baked in), with one small drawn accent on top that
 * belongs to the genre. A plain graded gradient sits underneath, so a
 * backdrop that cannot load (no network, no key, slow CDN) leaves a header
 * that still looks designed, never a hole. Fills its positioned parent.
 *
 * `backdrop` pins a specific TMDB backdrop path (a title's own, a genre's
 * top film); otherwise one is picked from the mood's pool by `seed`.
 */
export async function SceneBackdrop({ mood, seed = 0, backdrop, priority = false, width = 1280, drift = true, wordsAtTop = false }: { mood: MoodId; seed?: number; backdrop?: string | null; priority?: boolean; width?: 640 | 1280; drift?: boolean; wordsAtTop?: boolean }) {
  const path = backdrop ?? pickBackdrop(await getArtPool(), mood, seed);
  const spec = MOODS[mood];
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: spec.fallback }}>
      {path && (
        // The drift is scroll-driven CSS (.nk-drift): no JavaScript per frame. It is a layer of its own for as long as the page
        // is open, so only headers use it; the home rooms (many, and already moving) do not.
        <Image unoptimized src={artUrl(mood, path, width)} alt="" fill priority={priority} sizes="100vw" className={`${drift ? "nk-drift " : ""}object-cover`} style={{ objectPosition: spec.focus }} />
      )}
      <Accent mood={mood} wordsAtTop={wordsAtTop} />
    </div>
  );
}
