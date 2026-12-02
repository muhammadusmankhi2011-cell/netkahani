"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { parseAddParam } from "@/lib/auth/safe-next";
import type { MyListItemInput } from "@/lib/validation/my-list";

/**
 * "Return and add": a signed-out visitor who pressed the plus comes back to the same page with
 * ?add=movie:27205. Once signed in, add that title and tidy the address. This watches the address
 * itself, because signing in finishes before the browser has moved back to the page.
 */
export function PendingAdd({ ready, onAdd }: { ready: boolean; onAdd: (item: MyListItemInput) => void }) {
  const raw = useSearchParams().get("add");
  useEffect(() => {
    const pending = ready ? parseAddParam(raw) : null;
    if (!pending) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("add");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    onAdd({ tmdbId: pending.tmdbId, mediaType: pending.mediaType });
  }, [ready, raw, onAdd]);
  return null;
}
