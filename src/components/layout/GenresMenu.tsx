"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronDownIcon } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { DISTRICTS, genresIn } from "@/lib/genres";

/**
 * Desktop "Genres" menu, laid out like the Genres page: the six corners of
 * town, each with its genres. Radix handles the menu keyboard pattern
 * (Enter/Space/ArrowDown opens, arrows move, Escape closes and returns
 * focus). It opens with a 6px drop and a fade (200ms) and closes faster.
 * `children` are the trigger's underline pieces (from NavLinks).
 */
export function GenresMenu({ active, linkClass, children }: { active: boolean; linkClass: string; children?: ReactNode }) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger aria-current={active ? "page" : undefined} className={`${linkClass} gap-1`}>
        Genres
        <ChevronDownIcon aria-hidden="true" className="size-4 transition-transform duration-200 ease-(--ease-ui) group-data-[state=open]/link:rotate-180" />
        {children}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={8}
          className="z-50 w-[min(44rem,calc(100vw-2rem))] rounded-2xl bg-surface/95 p-3 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.85)] ring-1 ring-ink/12 backdrop-blur-xl data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-120 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1.5 data-[state=open]:duration-200"
        >
          <div className="grid grid-cols-3 gap-x-2 gap-y-4 p-2">
            {DISTRICTS.map((district) => (
              <DropdownMenu.Group key={district.scene}>
                <DropdownMenu.Label className="px-3 pb-1 text-xs font-semibold text-ink-muted">{district.name}</DropdownMenu.Label>
                {genresIn(district.scene).map((genre) => (
                  <DropdownMenu.Item key={genre.slug} asChild>
                    <Link href={`/genres/${genre.slug}`} className="flex min-h-10 items-center rounded-lg px-3 text-sm font-medium text-ink outline-none data-highlighted:bg-ink/10">
                      {genre.label}
                    </Link>
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Group>
            ))}
          </div>
          <DropdownMenu.Separator className="mx-2 my-1 h-px bg-ink/10" />
          <DropdownMenu.Item asChild>
            <Link href="/genres" className="flex min-h-11 items-center justify-between rounded-lg px-5 font-display text-lg font-semibold text-ink outline-none data-highlighted:bg-ink/10">
              All genres
            </Link>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
