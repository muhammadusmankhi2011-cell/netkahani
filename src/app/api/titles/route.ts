import { getGenreById, parseSort } from "@/lib/genres";
import { discoverGenre } from "@/lib/tmdb-browse";

/**
 * GET /api/titles?genre=28&sort=popular&page=2
 * The next page of a genre for "Load more". Lives on the server so the
 * TMDB key never reaches the browser; only known genres and pages 2-20.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const genre = getGenreById(Number(params.get("genre")));
  const page = Number(params.get("page"));

  if (!genre) return Response.json({ error: "Unknown genre." }, { status: 400 });
  if (!Number.isInteger(page) || page < 2 || page > 20) {
    return Response.json({ error: "page must be a whole number from 2 to 20." }, { status: 400 });
  }

  return Response.json(await discoverGenre(genre.id, parseSort(params.get("sort") ?? undefined), page));
}
