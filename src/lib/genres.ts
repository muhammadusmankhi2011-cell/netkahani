/**
 * Every TMDB movie genre, with the slug used in URLs (/genres/action), a
 * one-line description, and the illustrated scene that heads its page.
 * Ids are TMDB's own (GET /genre/movie/list); they have not changed in
 * years, so they live here instead of costing a request on every page.
 */

export type SceneId = "mountains-dawn" | "truck-highway" | "chai-dhaba" | "cinema-hall" | "rooftop-kites" | "rain-neon";

export type Genre = {
  id: number;
  slug: string;
  label: string;
  description: string;
  scene: SceneId;
};

export const GENRES: Genre[] = [
  { id: 28, slug: "action", label: "Action", description: "Chases, clashes and high stakes.", scene: "truck-highway" },
  { id: 12, slug: "adventure", label: "Adventure", description: "Long roads, high passes and stories that keep climbing.", scene: "mountains-dawn" },
  { id: 16, slug: "animation", label: "Animation", description: "Drawn worlds for every age.", scene: "rooftop-kites" },
  { id: 35, slug: "comedy", label: "Comedy", description: "Stories with a lighter side.", scene: "rooftop-kites" },
  { id: 80, slug: "crime", label: "Crime", description: "Heists, detectives and the people who get caught.", scene: "rain-neon" },
  { id: 99, slug: "documentary", label: "Documentary", description: "True stories, told by the people who lived them.", scene: "cinema-hall" },
  { id: 18, slug: "drama", label: "Drama", description: "Big feelings and unforgettable characters.", scene: "chai-dhaba" },
  { id: 10751, slug: "family", label: "Family", description: "Something everyone on the sofa will enjoy.", scene: "rooftop-kites" },
  { id: 14, slug: "fantasy", label: "Fantasy", description: "Magic, myths and other worlds.", scene: "mountains-dawn" },
  { id: 36, slug: "history", label: "History", description: "The past, retold on the big screen.", scene: "cinema-hall" },
  { id: 27, slug: "horror", label: "Horror", description: "For a properly restless night.", scene: "rain-neon" },
  { id: 10402, slug: "music", label: "Music", description: "Bands, singers and the songs that made them.", scene: "chai-dhaba" },
  { id: 9648, slug: "mystery", label: "Mystery", description: "Clues, secrets and a twist at the end.", scene: "rain-neon" },
  { id: 10749, slug: "romance", label: "Romance", description: "Love stories, sweet and complicated.", scene: "chai-dhaba" },
  { id: 878, slug: "sci-fi", label: "Sci-fi", description: "Strange worlds and future possibilities.", scene: "rain-neon" },
  { id: 10770, slug: "tv-movie", label: "TV movie", description: "Films made for the small screen.", scene: "cinema-hall" },
  { id: 53, slug: "thriller", label: "Thriller", description: "Tension that does not let go.", scene: "rain-neon" },
  { id: 10752, slug: "war", label: "War", description: "Soldiers, survivors and the cost of conflict.", scene: "truck-highway" },
  { id: 37, slug: "western", label: "Western", description: "Dust, horses and frontier justice.", scene: "truck-highway" },
];

export function getGenre(slug: string): Genre | undefined {
  return GENRES.find((genre) => genre.slug === slug);
}

export function getGenreById(id: number): Genre | undefined {
  return GENRES.find((genre) => genre.id === id);
}

/** How a genre page can be sorted (?sort=…). */
export const GENRE_SORTS = [
  { value: "popular", label: "Popular" },
  { value: "newest", label: "Newest" },
  { value: "top-rated", label: "Top rated" },
] as const;

export type GenreSort = (typeof GENRE_SORTS)[number]["value"];

export function parseSort(value: string | string[] | undefined): GenreSort {
  const sort = Array.isArray(value) ? value[0] : value;
  return GENRE_SORTS.some((option) => option.value === sort) ? (sort as GenreSort) : "popular";
}

/**
 * The six scenes as corners of the town, for the Genres page: each one's
 * name, a line in the site's voice, and (derived) the genres it holds.
 * Ordered as the page lays them out.
 */
export const DISTRICTS: Array<{ scene: SceneId; name: string; line: string }> = [
  { scene: "rain-neon", name: "Down the neon street", line: "Rain, shadows and somebody who isn’t telling the truth." },
  { scene: "chai-dhaba", name: "At the chai dhaba", line: "Love, music and family arguments over a cup that went cold." },
  { scene: "truck-highway", name: "On the highway", line: "Engines, battles and long roads with no speed limit." },
  { scene: "rooftop-kites", name: "Up on the rooftops", line: "Laughter, cartoons and films for the whole house." },
  { scene: "mountains-dawn", name: "In the mountains", line: "Quests, magic and the view from the top." },
  { scene: "cinema-hall", name: "Inside the old cinema", line: "True stories, history and films made for TV." },
];

export function genresIn(scene: SceneId): Genre[] {
  return GENRES.filter((genre) => genre.scene === scene);
}

// TMDB names a few genres differently from our labels (and series have
// combined genres like "Action & Adventure"): map them to our slugs.
const NAME_ALIASES: Record<string, string> = {
  "science fiction": "sci-fi",
  "sci-fi & fantasy": "sci-fi",
  "action & adventure": "action",
  "war & politics": "war",
  kids: "family",
};

/** Our genre for a TMDB genre name ("Science Fiction" → Sci-fi), if we have one. */
export function genreForName(name: string): Genre | undefined {
  const key = name.toLowerCase();
  const slug = NAME_ALIASES[key];
  return slug ? getGenre(slug) : GENRES.find((genre) => genre.label.toLowerCase() === key);
}
