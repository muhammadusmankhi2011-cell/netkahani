import { cacheLife } from "next/cache";
import { MOODS, type MoodId } from "@/lib/art";
import { genreShelf, getPopularPage } from "@/lib/tmdb-browse";
import type { Title } from "@/types/title";

/**
 * Backdrops available for each mood: the TMDB backdrop paths of the popular
 * films in that mood's genres. Cached for hours, so a header costs no extra
 * request. If TMDB cannot be reached the pool is empty and headers show
 * their graded gradient instead (see SceneBackdrop).
 */
export type ArtPool = Record<MoodId, string[]>;

export async function getArtPool(): Promise<ArtPool> {
  "use cache";
  cacheLife("hours");
  const pool = {} as ArtPool;
  await Promise.all(
    (Object.keys(MOODS) as MoodId[]).map(async (mood) => {
      try {
        const lists = MOODS[mood].genres.length ? await Promise.all(MOODS[mood].genres.map((id) => genreShelf(id))) : [(await getPopularPage()).titles];
        const paths = lists.flat().map((t) => t.backdropPath).filter((p): p is string => !!p && /^\/[A-Za-z0-9_-]{8,40}\.jpg$/.test(p));
        pool[mood] = [...new Set(paths)];
      } catch {
        pool[mood] = [];
      }
    }),
  );
  return pool;
}

/** A stable pick from a mood's pool: the same seed always gives the same picture, different seeds give different ones. */
export function pickBackdrop(pool: ArtPool, mood: MoodId, seed: number): string | null {
  const list = pool[mood];
  return list.length ? list[Math.abs(seed) % list.length] : null;
}

/** A small number from a string, to seed picks by page title. */
export function seedOf(text: string): number {
  let h = 7;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return h;
}

const plain = (text: string) => text.toLowerCase().replace(/[^a-z]/g, "").replace("sciencefiction", "scifi");

/**
 * The backdrop for a genre's own header or room. Big films top several
 * genres (the same burning forest headed both Action and Adventure), so:
 * first a film whose FIRST listed genre is this one; failing that, the
 * first film that is not among the popular titles the dusk headers use;
 * failing that, the first film with a backdrop.
 */
export async function genreBackdrop(titles: Title[], genreLabel: string): Promise<string | null> {
  const withArt = titles.filter((t) => t.backdropPath);
  const own = withArt.find((t) => t.genres[0] && plain(t.genres[0]) === plain(genreLabel));
  if (own) return own.backdropPath;
  const popular = new Set((await getArtPool()).dusk.slice(0, 12));
  return (withArt.find((t) => !popular.has(t.backdropPath ?? "")) ?? withArt[0])?.backdropPath ?? null;
}
