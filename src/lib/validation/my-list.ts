import { z } from "zod";

export const myListItemSchema = z.object({
  tmdbId: z.number().int().positive().max(2_147_483_647),
  mediaType: z.enum(["movie", "tv"]),
});

export type MyListItemInput = z.infer<typeof myListItemSchema>;

export type MyListItem = MyListItemInput & {
  id: string;
  addedAt: string;
};
