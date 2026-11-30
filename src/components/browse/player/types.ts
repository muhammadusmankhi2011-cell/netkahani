import type { Title } from "@/types/title";
import type { Trailer } from "@/types/tmdb";

/**
 * One entry in the player's queue. `trailer` is the official trailer when
 * the page already knows it, `null` when it knows there is none, and
 * `undefined` when the player should look it up (row cards don't fetch
 * trailers for every poster up front).
 */
export type PlayItem = {
  id: number;
  mediaType: Title["mediaType"];
  title: string;
  year: number | null;
  voteAverage: number;
  trailer?: Trailer | null;
};

export function toPlayItem(title: Title, trailer?: Trailer | null): PlayItem {
  return { id: title.id, mediaType: title.mediaType, title: title.title, year: title.year, voteAverage: title.voteAverage, trailer };
}

export const itemKey = (item: Pick<PlayItem, "id" | "mediaType">) => `${item.mediaType}-${item.id}`;
