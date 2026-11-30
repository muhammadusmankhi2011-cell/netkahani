"use client";

import Link from "next/link";
import { MenuIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { GENRES } from "@/lib/genres";
import { NAV_ITEMS, isActive } from "./nav-items";

/**
 * Phone and tablet navigation: a full-screen sheet built on the Radix
 * dialog (traps focus, closes on Escape, returns focus to the menu button).
 * Lists every section, Search, and all genres. Every link closes the sheet.
 */
export function MobileMenu({ pathname }: { pathname?: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <MenuIcon />
        </Button>
      </DialogTrigger>
      <DialogContent className="top-0 left-0 h-dvh max-w-none translate-x-0 translate-y-0 content-start gap-6 overflow-y-auto rounded-none bg-midnight/97 px-6 pt-20 pb-10 ring-0 sm:max-w-none data-open:zoom-in-100 data-open:slide-in-from-top-2 data-closed:zoom-out-100">
        <DialogTitle className="px-3">Browse</DialogTitle>
        <DialogDescription className="sr-only">Site sections and genres</DialogDescription>
        <nav aria-label="Main menu">
          <ul className="grid gap-1">
            {[...NAV_ITEMS, { href: "/search", label: "Search" } as const].map((item) => (
              <li key={item.href}>
                <DialogClose asChild>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href, pathname) ? "page" : undefined}
                    className="flex min-h-12 items-center gap-3 rounded-xl px-3 font-display text-2xl font-medium text-ink/80 aria-[current=page]:bg-ink/10 aria-[current=page]:text-ink"
                  >
                    {item.href === "/search" && <SearchIcon aria-hidden="true" className="size-5" />}
                    {item.label}
                  </Link>
                </DialogClose>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Genres">
          <h2 className="px-3 text-sm font-medium text-ink-muted">Genres</h2>
          <ul className="mt-2 grid grid-cols-2 gap-1">
            {GENRES.map((genre) => (
              <li key={genre.slug}>
                <DialogClose asChild>
                  <Link
                    href={`/genres/${genre.slug}`}
                    aria-current={pathname === `/genres/${genre.slug}` ? "page" : undefined}
                    className="flex min-h-11 items-center rounded-lg px-3 text-ink/85 aria-[current=page]:bg-ink/10 aria-[current=page]:text-ink"
                  >
                    {genre.label}
                  </Link>
                </DialogClose>
              </li>
            ))}
          </ul>
        </nav>
      </DialogContent>
    </Dialog>
  );
}
