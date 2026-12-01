import type { MediaType, Title } from "@/types/title";

export type TmdbVideo = {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  publishedAt: string;
};

export type Trailer = TmdbVideo & { site: "YouTube" };

/** One cast member as the title page shows them. */
export type CastMember = { name: string; character: string | null; profilePath: string | null };

export type TitleDetails = Title & {
  runtime: number | null;
  /** The short line TMDB keeps for a title ("Your mind is the scene of the crime."), when there is one. */
  tagline: string | null;
  cast: CastMember[];
  videos: TmdbVideo[];
  /** TMDB's recommendations for this title ("More like this"). */
  similar: Title[];
};

export type MediaTitle = { id: number; mediaType: MediaType };
