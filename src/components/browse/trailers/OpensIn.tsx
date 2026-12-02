"use client";

import { useSyncExternalStore } from "react";

/**
 * "in 12 days" / "tomorrow" / "today" for an opening date ("YYYY-MM-DD").
 * Worked out on the client from the visitor's own today (the page is cached
 * for an hour, so a server-made countdown could be a day off). The server
 * and the first client render give nothing, so nothing mismatches; the exact
 * date is always printed next to it.
 */
export function OpensIn({ date, className }: { date: string | null | undefined; className?: string }) {
  const text = useSyncExternalStore(
    () => () => {},
    () => describe(date),
    () => "",
  );
  return text ? <span className={className}>{text}</span> : null;
}

function describe(date: string | null | undefined): string {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((Date.parse(`${date}T00:00:00Z`) - today) / 86_400_000);
  if (days < 0) return "in cinemas";
  if (days === 0) return "opens today";
  if (days === 1) return "opens tomorrow";
  return `opens in ${days} days`;
}
