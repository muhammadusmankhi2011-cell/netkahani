import { getBestTrailer, getVideos } from "@/lib/tmdb";

/** Returns the best official YouTube trailer (or `{ trailer: null }`). */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawId = searchParams.get("id");
  const mediaType = searchParams.get("mediaType");
  const id = Number(rawId);

  if (!rawId || !/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id < 1) {
    return Response.json({ error: "A positive TMDB title id is required." }, { status: 400 });
  }
  if (mediaType !== "movie" && mediaType !== "tv") {
    return Response.json({ error: "mediaType must be movie or tv." }, { status: 400 });
  }

  const videos = await getVideos(id, mediaType);
  return Response.json({ trailer: getBestTrailer(videos) });
}
