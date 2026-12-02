"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Trash2Icon } from "lucide-react";
import { PlayQueue } from "@/components/browse/player/PlayQueue";
import { toPlayItem } from "@/components/browse/player/types";
import { TitleCard } from "@/components/browse/TitleCard";
import { TITLE_GRID } from "@/components/browse/TitleGrid";
import { Button } from "@/components/ui/button";
import type { MyListItem } from "@/lib/validation/my-list";
import type { Title } from "@/types/title";
import { useAccount } from "./AccountProvider";

export type MyListEntry = MyListItem & { title: Title | null };

type Sort = "recent" | "oldest" | "az";
const SORTS: Array<{ value: Sort; label: string }> = [
  { value: "recent", label: "Recently added" },
  { value: "oldest", label: "Oldest first" },
  { value: "az", label: "A to Z" },
];

/**
 * The list itself. The server sends the saved titles with their TMDB details; this component
 * shows the ones that are still on the shared list, so removing a title (the plate on the
 * poster or the Remove button) takes it off at once and puts it back if the server says no.
 */
export function MyListGrid({ entries }: { entries: MyListEntry[] }) {
  const account = useAccount();
  const [sort, setSort] = useState<Sort>("recent");

  const shown = useMemo(() => {
    // While the account answer is on its way, show what the server sent.
    const kept = account.status === "signed-in" ? entries.filter((entry) => account.has({ tmdbId: entry.tmdbId, mediaType: entry.mediaType })) : entries;
    const name = (entry: MyListEntry) => entry.title?.title ?? "";
    return [...kept].sort((a, b) =>
      sort === "az" ? name(a).localeCompare(name(b)) : sort === "oldest" ? a.addedAt.localeCompare(b.addedAt) : b.addedAt.localeCompare(a.addedAt),
    );
  }, [entries, account, sort]);

  if (account.status === "signed-out") {
    return (
      <div role="status" className="max-w-xl">
        <p className="font-display text-2xl font-semibold text-ink">Your session ended.</p>
        <Button asChild className="mt-5"><Link href="/sign-in?next=%2Fmy-list">Sign in again</Link></Button>
      </div>
    );
  }

  if (shown.length === 0) return <EmptyList />;

  const playable = shown.flatMap((entry) => (entry.title ? [entry.title] : []));
  // Where each title sits in the trailer queue (titles TMDB cannot find are not in it).
  const queueIndexOf = new Map(shown.filter((entry) => entry.title).map((entry, position) => [entry.id, position]));

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="nk-board text-xs" aria-live="polite">{shown.length} {shown.length === 1 ? "title" : "titles"}</p>
        <div role="group" aria-label="Sort my list" className="flex flex-wrap gap-2">
          {SORTS.map((option) => (
            <button key={option.value} type="button" onClick={() => setSort(option.value)} aria-pressed={sort === option.value} data-lit={sort === option.value} className="nk-plaque">
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <PlayQueue items={playable.map((title) => toPlayItem(title))}>
        <ul className={TITLE_GRID}>
          {shown.map((entry) => {
            const index = queueIndexOf.get(entry.id);
            return (
              <li key={entry.id}>
                {entry.title ? (
                  <TitleCard title={entry.title} index={index} />
                ) : (
                  <div className="grid aspect-2/3 place-items-center rounded-xl bg-surface p-4 text-center text-sm text-ink-muted ring-1 ring-ink/10">
                    This title is not available from TMDB right now.
                  </div>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="mt-1 -ml-2 h-11 text-ink-muted hover:text-ink"
                  onClick={() => void account.toggle({ tmdbId: entry.tmdbId, mediaType: entry.mediaType }, entry.title?.title ?? "this title")}
                  aria-label={`Remove ${entry.title?.title ?? "this title"} from My List`}
                >
                  <Trash2Icon aria-hidden="true" className="size-4" />
                  Remove
                </Button>
              </li>
            );
          })}
        </ul>
      </PlayQueue>
    </div>
  );
}

function EmptyList() {
  return (
    <div className="grid max-w-2xl gap-6 py-6">
      <div aria-hidden="true" className="nk-board w-fit text-xs">Nothing here yet</div>
      <h2 className="font-display text-section font-semibold text-balance text-ink">Your list is empty, for now.</h2>
      <p className="max-w-lg text-lg leading-relaxed text-pretty text-ink/85">
        Tap the plus on any poster, or the My List button on a title page, and it will wait for you here.
      </p>
      <div className="flex flex-wrap gap-4">
        <Button asChild><Link href="/">Browse trailers</Link></Button>
        <Button asChild variant="secondary"><Link href="/new-and-popular">See what is new</Link></Button>
      </div>
    </div>
  );
}
