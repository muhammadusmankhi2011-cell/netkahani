"use client";

import { useState } from "react";
import Link from "next/link";
import type { MyListItem } from "@/lib/validation/my-list";

type MyListClientProps = {
  initialItems: MyListItem[];
  initialError?: string;
};

export function MyListClient({ initialItems, initialError }: MyListClientProps) {
  const [items, setItems] = useState(initialItems);
  const [error, setError] = useState(initialError);
  const [removing, setRemoving] = useState<string | null>(null);

  async function remove(item: MyListItem) {
    setError(undefined);
    setRemoving(item.id);
    setItems((current) => current.filter((entry) => entry.id !== item.id));

    try {
      const response = await fetch("/api/my-list", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tmdbId: item.tmdbId, mediaType: item.mediaType }),
      });
      if (!response.ok) throw new Error("remove failed");
    } catch {
      setItems((current) => [...current, item].sort((a, b) => b.addedAt.localeCompare(a.addedAt)));
      setError("Could not remove that title. Please try again.");
    } finally {
      setRemoving(null);
    }
  }

  return (
    <div className="my-list-content">
      {error ? <p role="alert">{error}</p> : null}
      {items.length === 0 ? (
        <p>Your list is empty. Browse a title, then use the My List API to save it while card controls are being styled.</p>
      ) : (
        <ul className="my-list-items">
          {items.map((item) => (
            <li key={item.id} className="my-list-item">
              <Link href={`/title/${item.tmdbId}?type=${item.mediaType}`}>{item.mediaType === "movie" ? "Film" : "Series"} #{item.tmdbId}</Link>
              <button type="button" onClick={() => remove(item)} disabled={removing === item.id}>
                {removing === item.id ? "Removing…" : "Remove"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
