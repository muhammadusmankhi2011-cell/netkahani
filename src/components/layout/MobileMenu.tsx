"use client";

import Link from "next/link";
import { MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { NAV_ITEMS } from "./nav-items";

/**
 * Phone navigation: a full-screen menu built on the Radix dialog, which
 * traps focus, closes on Escape and returns focus to the menu button.
 */
export function MobileMenu() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <MenuIcon />
        </Button>
      </DialogTrigger>
      <DialogContent className="top-0 left-0 h-dvh max-w-none translate-x-0 translate-y-0 content-start gap-8 rounded-none bg-midnight/97 px-6 pt-20 ring-0 sm:max-w-none data-open:zoom-in-100 data-open:slide-in-from-top-2 data-closed:zoom-out-100">
        <DialogTitle className="px-3">Browse</DialogTitle>
        <DialogDescription className="sr-only">Site sections</DialogDescription>
        <nav aria-label="Main menu">
          <ul className="grid gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                {/* Closing on click so the menu doesn't stay open over the new page. */}
                <DialogClose asChild>
                  <Link
                    href={item.href}
                    className="flex min-h-12 items-center rounded-xl px-3 font-display text-2xl font-medium text-ink"
                  >
                    {item.label}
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
