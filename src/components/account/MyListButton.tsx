"use client";

import { useState } from "react";
import { CheckIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { MediaType } from "@/types/title";
import { useAccount } from "./AccountProvider";

type Props = {
  id: number;
  mediaType: MediaType;
  title: string;
  /** plate: a small square icon button (cards, the player). stub: a labelled ticket button (title page). */
  variant?: "plate" | "stub";
  className?: string;
  /** Called just before a signed-out visitor is sent to sign-in (the player closes itself here). */
  onSignInRequired?: () => void;
};

/**
 * Add to or remove from My List. Hidden when accounts are not set up. Signed out, it sends the
 * person to sign-in and the title is added when they come back. The icon swaps with a small turn
 * and pop (transform and opacity only; reduced motion shows the final state).
 */
export function MyListButton({ id, mediaType, title, variant = "plate", className = "", onSignInRequired }: Props) {
  const account = useAccount();
  const [pop, setPop] = useState(0);
  if (account.status === "unconfigured") return null;

  const item = { tmdbId: id, mediaType };
  const saved = account.has(item);
  const label = `Add ${title} to My List`;
  const onClick = () => {
    if (account.status !== "signed-in") onSignInRequired?.();
    else setPop((count) => count + 1);
    void account.toggle(item, title);
  };
  const icon = (
    <span key={pop} aria-hidden="true" className={`relative grid size-5 place-items-center ${pop > 0 ? "nk-pop" : ""}`}>
      <PlusIcon className={`absolute size-5 transition-[opacity,transform] duration-200 ease-(--ease-ui) ${saved ? "scale-50 rotate-90 opacity-0" : ""}`} />
      <CheckIcon className={`absolute size-5 transition-[opacity,transform] duration-200 ease-(--ease-ui) ${saved ? "" : "scale-50 -rotate-90 opacity-0"}`} />
    </span>
  );

  if (variant === "stub") {
    return (
      <Button type="button" variant="secondary" onClick={onClick} aria-pressed={saved} aria-label={label} aria-busy={account.status === "loading"} className={className}>
        {icon}
        {saved ? "In My List" : "My List"}
      </Button>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={label}
      aria-busy={account.status === "loading"}
      className={`nk-plate size-11 ${saved ? "[--plate-fill:var(--color-maroon)] [--plate-fill-hover:var(--color-maroon-hover)]" : "[--plate-fill:#242c52] [--plate-fill-hover:#3a4580]"} [--plate-ink:var(--color-ink)] ${className}`}
    >
      {icon}
    </button>
  );
}
