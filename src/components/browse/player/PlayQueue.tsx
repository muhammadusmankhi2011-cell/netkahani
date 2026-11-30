"use client";

import { createContext, use, type ReactNode } from "react";
import type { PlayItem } from "./types";

const QueueContext = createContext<PlayItem[] | null>(null);

/**
 * Shares one row's trailer queue with all its cards. Sending the queue once
 * per row (instead of once per card) keeps the page payload small; each
 * card's Play button only needs its own index.
 */
export function PlayQueue({ items, children }: { items: PlayItem[]; children: ReactNode }) {
  return <QueueContext value={items}>{children}</QueueContext>;
}

export function usePlayQueue(): PlayItem[] | null {
  return use(QueueContext);
}
