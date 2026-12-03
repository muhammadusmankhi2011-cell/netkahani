"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useAccount } from "@/components/account/AccountProvider";
import { useMediaQuery } from "@/components/hooks/useMediaQuery";
import { accountHref } from "@/lib/auth/safe-next";
import type { Trailer } from "@/types/tmdb";
import { usePlayer } from "../player/PlayerProvider";
import type { PlayItem } from "../player/types";

/** The choices on the Intermission that need the browser: who is signed in, a random pick, scrolling back up. */

function Words({ label, note, live = false }: { label: string; note: string; live?: boolean }) {
  return (
    <span className="nk-choice-words">
      <span className="block font-display text-2xl font-semibold text-ink">{label}</span>
      <span aria-live={live ? "polite" : undefined} className="mt-1 block text-sm leading-snug text-ink/85">{note}</span>
    </span>
  );
}

/** My List for people who are signed in; Sign in (and then My List) for everyone else. */
export function HubMyList({ children }: { children: ReactNode }) {
  const { status } = useAccount();
  const signedOut = status === "signed-out";
  return (
    <Link href={signedOut ? accountHref("/sign-in", "/my-list") : "/my-list"} className="nk-choice h-full min-h-32 lg:min-h-40">
      {children}
      <Words label={signedOut ? "Sign in" : "My List"} note={signedOut ? "Keep your own list" : "The ones you saved"} />
    </Link>
  );
}

const shuffled = <T,>(list: T[]) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/** A random trending title that really has a trailer, opened in the fullscreen player. */
export function HubSurprise({ pool, children }: { pool: PlayItem[]; children: ReactNode }) {
  const { play } = usePlayer();
  const [busy, setBusy] = useState(false);

  const surprise = async (button: HTMLButtonElement) => {
    if (busy || pool.length === 0) return;
    setBusy(true);
    const queue = shuffled(pool);
    // Try a few until one has a trailer, so the surprise is not "Trailer not available".
    for (let tries = 0; tries < Math.min(4, queue.length) && !queue[0].trailer; tries++) {
      const item = queue[0];
      try {
        const response = await fetch(`/api/trailer?id=${item.id}&mediaType=${item.mediaType}`);
        const data = response.ok ? ((await response.json()) as { trailer: Trailer | null }) : { trailer: null };
        if (data.trailer) queue[0] = { ...item, trailer: data.trailer };
        else queue.push(queue.shift()!);
      } catch {
        break;
      }
    }
    setBusy(false);
    // The player gives focus back to whoever opened it.
    button.focus({ preventScroll: true });
    play(queue, 0);
  };

  return (
    <button type="button" onClick={(event) => void surprise(event.currentTarget)} aria-busy={busy} className="nk-choice h-full min-h-32 w-full text-left lg:min-h-40">
      {children}
      <Words live label="Surprise me" note={busy ? "Finding a reel…" : "A random trending trailer"} />
    </button>
  );
}

/** Back to the street, to watch the evening again. */
export function HubAgain() {
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <button
      type="button"
      // Instant: a smooth scroll would rush the whole story past backwards.
      onClick={() => {
        window.scrollTo({ top: 0, behavior: "instant" });
        const main = document.getElementById("main");
        main?.setAttribute("tabindex", "-1");
        main?.focus({ preventScroll: true });
      }}
      className="mt-6 inline-flex min-h-11 cursor-pointer items-center font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink"
    >
      {still ? "Back to the top" : "Watch the tour again"}
    </button>
  );
}
