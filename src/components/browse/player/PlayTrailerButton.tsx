"use client";

import type { ReactNode } from "react";
import { PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePlayQueue } from "./PlayQueue";
import { usePlayer } from "./PlayerProvider";
import type { PlayItem } from "./types";

type Props = {
  /** The list this button plays from (a row, a feed). Inside a <PlayQueue>, it can be left out. */
  queue?: PlayItem[];
  index: number;
  /**
   * primary: the gold button (hero, title page, spotlight). secondary: lists.
   * icon: a round button over a card. bare: an unstyled wrapper (tiles), styled by `className`.
   */
  variant?: "primary" | "secondary" | "icon" | "bare";
  className?: string;
  unavailableClassName?: string;
  children?: ReactNode;
};

/**
 * Opens the fullscreen player at this title. When the page already knows
 * there is no official trailer, it shows "Trailer not available" instead of
 * a button that would lead nowhere.
 */
export function PlayTrailerButton({ queue, index, variant = "primary", className = "", unavailableClassName, children }: Props) {
  const { play } = usePlayer();
  const shared = usePlayQueue();
  const list = queue ?? shared ?? [];
  const item = list[index];
  if (!item) return null;
  const label = `Play trailer for ${item.title}`;

  if (item.trailer === null) {
    if (variant === "icon" || variant === "bare") return null;
    return <p className={unavailableClassName ?? "text-sm font-medium text-ink-muted"}>Trailer not available</p>;
  }

  const open = () => play(list, index);

  if (variant === "bare") {
    return (
      <button type="button" onClick={open} aria-label={label} className={className}>
        {children}
      </button>
    );
  }
  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={open}
        aria-label={label}
        className={`inline-flex size-11 items-center justify-center rounded-full bg-ink text-midnight shadow-lg transition-transform duration-200 ease-(--ease-out-soft) hover:scale-105 active:scale-95 ${className}`}
      >
        <PlayIcon aria-hidden="true" className="size-5 translate-x-px fill-current" />
      </button>
    );
  }
  return (
    <Button onClick={open} variant={variant === "primary" ? "default" : "secondary"} aria-label={label} className={className}>
      <PlayIcon className="fill-current" aria-hidden="true" />
      Play trailer
    </Button>
  );
}
