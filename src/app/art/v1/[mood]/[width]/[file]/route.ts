import { MOODS, type MoodId } from "@/lib/art";
import { gradeBackdrop } from "@/lib/grade";

/**
 * GET /art/v1/<mood>/<width>/<tmdb file>: a TMDB backdrop painted in one of our
 * moods (lib/grade.ts). Only those exact shapes are accepted (a known mood,
 * 640 or 1280, and a TMDB-style file name), so this cannot be used to make
 * the server fetch anything else. The TMDB image CDN can be slow from some
 * networks, so the fetch waits up to 25s; on any failure the page keeps its
 * plain gradient instead.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ mood: string; width: string; file: string }> }) {
  const { mood, width, file } = await params;
  if (!(mood in MOODS) || (width !== "640" && width !== "1280") || !/^[A-Za-z0-9_-]{8,40}\.jpg$/.test(file)) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const source = await fetch(`https://image.tmdb.org/t/p/w1280/${file}`, { signal: AbortSignal.timeout(25_000) });
    if (!source.ok) return new Response("Not found", { status: 404 });
    const graded = await gradeBackdrop(Buffer.from(await source.arrayBuffer()), mood as MoodId, Number(width));
    return new Response(new Uint8Array(graded), {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" },
    });
  } catch {
    return new Response("Unavailable", { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
