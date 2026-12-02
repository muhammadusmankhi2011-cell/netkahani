import { getBestTrailer, getVideos } from "@/lib/tmdb";
import { z } from "zod";

const trailerQuerySchema = z.object({
  id: z.string().regex(/^\d+$/).transform(Number).refine(Number.isSafeInteger).refine((id) => id > 0),
  mediaType: z.enum(["movie", "tv"]),
});

/** Returns the best official YouTube trailer (or `{ trailer: null }`). */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = trailerQuerySchema.safeParse({ id: searchParams.get("id"), mediaType: searchParams.get("mediaType") });
  if (!parsed.success) return Response.json({ error: "A positive TMDB title id and media type are required." }, { status: 400 });

  const videos = await getVideos(parsed.data.id, parsed.data.mediaType);
  return Response.json({ trailer: getBestTrailer(videos) });
}
