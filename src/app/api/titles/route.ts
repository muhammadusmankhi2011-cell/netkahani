import { getGenreById, parseSort } from "@/lib/genres";
import { discoverGenre } from "@/lib/tmdb-browse";
import { z } from "zod";

const titlesQuerySchema = z.object({
  genre: z.string().regex(/^\d+$/).transform(Number).refine(Number.isSafeInteger),
  page: z.string().regex(/^\d+$/).transform(Number).refine((page) => page >= 2 && page <= 20),
  sort: z.enum(["popular", "newest", "top-rated"]).optional(),
});

/**
 * GET /api/titles?genre=28&sort=popular&page=2
 * The next page of a genre for "Load more". Lives on the server so the
 * TMDB key never reaches the browser; only known genres and pages 2-20.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const parsed = titlesQuerySchema.safeParse({
    genre: params.get("genre"),
    page: params.get("page"),
    sort: params.get("sort") ?? undefined,
  });

  if (!parsed.success) return Response.json({ error: "Use a known genre, a whole page number from 2 to 20, and a valid sort." }, { status: 400 });
  const genre = getGenreById(parsed.data.genre);
  if (!genre) return Response.json({ error: "Unknown genre." }, { status: 400 });

  return Response.json(await discoverGenre(genre.id, parseSort(parsed.data.sort), parsed.data.page));
}
