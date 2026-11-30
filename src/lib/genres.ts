export type BrowseGenre = {
  id: number;
  slug: string;
  label: string;
  description: string;
};

/** The six browse shelves and their matching movie-genre ids on TMDB. */
export const BROWSE_GENRES: BrowseGenre[] = [
  { id: 28, slug: "action", label: "Action", description: "Chases, clashes and high stakes." },
  { id: 35, slug: "comedy", label: "Comedy", description: "Stories with a lighter side." },
  { id: 18, slug: "drama", label: "Drama", description: "Big feelings and unforgettable characters." },
  { id: 27, slug: "horror", label: "Horror", description: "For a properly restless night." },
  { id: 878, slug: "sci-fi", label: "Sci-fi", description: "Strange worlds and future possibilities." },
  { id: 16, slug: "animation", label: "Animation", description: "Drawn worlds for every age." },
];

export function getBrowseGenre(slug: string): BrowseGenre | undefined {
  return BROWSE_GENRES.find((genre) => genre.slug === slug);
}
