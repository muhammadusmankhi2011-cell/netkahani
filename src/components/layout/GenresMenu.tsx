"use client";

import Link from "next/link";
import { ChevronDownIcon } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { GENRES } from "@/lib/genres";

/**
 * Desktop "Genres" dropdown. Radix handles the menu keyboard pattern
 * (Enter/Space/ArrowDown opens, arrows move, Escape closes and returns
 * focus). The first item goes to the full Genres page.
 */
export function GenresMenu({ active, linkClass }: { active: boolean; linkClass: string }) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger aria-current={active ? "page" : undefined} className={`${linkClass} gap-1`}>
        Genres
        <ChevronDownIcon aria-hidden="true" className="size-4 transition-transform duration-200 ease-(--ease-out-soft) group-data-[state=open]/link:rotate-180" />
        <span aria-hidden="true" className="absolute inset-x-3 bottom-2 h-0.5 origin-left scale-x-0 rounded-full bg-ink transition-transform duration-300 ease-(--ease-out-soft) group-hover/link:scale-x-100 group-aria-[current=page]/link:scale-x-100" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="z-50 w-[min(38rem,calc(100vw-2rem))] rounded-2xl border border-ink/10 bg-surface p-3 shadow-2xl shadow-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0"
        >
          <DropdownMenu.Item asChild>
            <Link href="/genres" className="mb-2 flex min-h-11 items-center rounded-lg px-3 font-display text-lg font-semibold text-ink outline-none data-highlighted:bg-ink/10">
              All genres
            </Link>
          </DropdownMenu.Item>
          <div className="grid grid-cols-3 gap-1">
            {GENRES.map((genre) => (
              <DropdownMenu.Item key={genre.slug} asChild>
                <Link href={`/genres/${genre.slug}`} className="flex min-h-10 items-center rounded-lg px-3 text-sm text-ink/90 outline-none data-highlighted:bg-ink/10 data-highlighted:text-ink">
                  {genre.label}
                </Link>
              </DropdownMenu.Item>
            ))}
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
