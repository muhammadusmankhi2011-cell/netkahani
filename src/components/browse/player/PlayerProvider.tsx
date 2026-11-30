"use client";

import { createContext, use, useCallback, useRef, useState, type ReactNode } from "react";
import type { Trailer } from "@/types/tmdb";
import { TrailerPlayer } from "./TrailerPlayer";
import { itemKey, type PlayItem } from "./types";

type PlayerApi = { play: (queue: PlayItem[], index: number) => void };
const PlayerContext = createContext<PlayerApi | null>(null);

export function usePlayer(): PlayerApi {
  const api = use(PlayerContext);
  if (!api) throw new Error("Play trailer buttons must sit inside <PlayerProvider> (the browse layout).");
  return api;
}

/**
 * One trailer player for the whole site. Any Play trailer button calls
 * play(queue, index); the queue is the row or list it came from, so the
 * player can step to the next and previous trailer. Trailers looked up on
 * demand are cached here for the visit.
 */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<{ queue: PlayItem[]; index: number } | null>(null);
  const [found, setFound] = useState<Record<string, Trailer | null>>({});
  const opener = useRef<HTMLElement | null>(null);

  const play = useCallback((queue: PlayItem[], index: number) => {
    // Remember who opened the player: focus goes back there on close (Safari
    // does not focus buttons on click, so Radix alone can't rely on it).
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSession({ queue, index });
  }, []);

  // Stable: the player's fullscreen effect depends on it.
  const close = useCallback(() => setSession(null), []);
  const changeIndex = useCallback((index: number) => setSession((current) => (current ? { ...current, index } : current)), []);

  const lookUp = useCallback(async (item: PlayItem) => {
    const key = itemKey(item);
    try {
      const response = await fetch(`/api/trailer?id=${item.id}&mediaType=${item.mediaType}`);
      const data = response.ok ? ((await response.json()) as { trailer: Trailer | null }) : { trailer: null };
      setFound((current) => ({ ...current, [key]: data.trailer }));
    } catch {
      setFound((current) => ({ ...current, [key]: null }));
    }
  }, []);

  return (
    <PlayerContext value={{ play }}>
      {children}
      {session && (
        <TrailerPlayer
          queue={session.queue}
          index={session.index}
          found={found}
          onLookUp={lookUp}
          onIndexChange={changeIndex}
          onClose={close}
          returnFocusTo={opener}
        />
      )}
    </PlayerContext>
  );
}
