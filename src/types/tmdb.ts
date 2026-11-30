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

export type TitleDetails = Title & {
  runtime: number | null;
  cast: string[];
  videos: TmdbVideo[];
};

export type MediaTitle = { id: number; mediaType: MediaType };
