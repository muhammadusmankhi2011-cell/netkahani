"use client";

import Link from "next/link";
import { BookmarkIcon, ChevronDownIcon, LogOutIcon, MonitorXIcon, UserIcon } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { Button } from "@/components/ui/button";
import { accountHref } from "@/lib/auth/safe-next";
import { useAccount } from "./AccountProvider";

// One fixed width on wider screens for all three states (loading, signed out, signed in),
// so the header never shifts when the account answer arrives.
const slot = "flex h-11 min-w-11 items-center justify-end sm:w-[8.5rem]";

/**
 * The header's account control: a Sign in ticket when signed out, a small menu (My List, Sign out)
 * with the person's initial when signed in, and a quiet blank while we find out.
 */
export function AccountMenu({ pathname }: { pathname?: string }) {
  const { status, user, signOut } = useAccount();

  if (status === "loading") return <div aria-hidden="true" className={slot} />;

  if (status !== "signed-in") {
    const here = pathname && !pathname.startsWith("/sign-") ? pathname : null;
    const href = accountHref("/sign-in", here);
    return (
      <div className={slot}>
        <Button asChild variant="ghost" size="icon" className="sm:hidden">
          <Link href={href} aria-label="Sign in"><UserIcon /></Link>
        </Button>
        <Button asChild variant="secondary" size="sm" className="hidden w-full sm:inline-flex">
          <Link href={href} aria-current={pathname === "/sign-in" ? "page" : undefined}>Sign in</Link>
        </Button>
      </div>
    );
  }

  const name = user?.name.trim() || "You";
  const initial = name.charAt(0).toUpperCase();
  const itemClass = "flex min-h-11 w-full items-center gap-3 px-4 text-sm font-medium text-ink outline-none data-highlighted:bg-ink/10";

  return (
    <div className={slot}>
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger
          aria-label={`Account menu for ${name}`}
          className="group/account flex h-11 items-center gap-2 rounded-sm pr-1 pl-0.5 text-ink transition-transform duration-150 ease-(--ease-ui) hover:-translate-y-px active:translate-y-0"
        >
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-maroon font-display text-base font-semibold ring-1 ring-ink/25">{initial}</span>
          <span className="hidden max-w-[5.5rem] truncate text-sm font-medium sm:inline">{name}</span>
          <ChevronDownIcon aria-hidden="true" className="hidden size-4 transition-transform duration-200 ease-(--ease-ui) group-data-[state=open]/account:rotate-180 sm:block" />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={8}
            className="z-50 w-64 overflow-hidden rounded-sm bg-surface py-1 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.85)] ring-1 ring-ink/12 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-120 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1.5 data-[state=open]:duration-200"
          >
            <DropdownMenu.Label className="px-4 pt-3 pb-2">
              <span className="block truncate font-display text-base font-semibold text-ink">{name}</span>
              {user?.email && <span className="block truncate text-xs text-ink-muted">{user.email}</span>}
            </DropdownMenu.Label>
            <DropdownMenu.Separator className="my-1 h-px bg-ink/10" />
            <DropdownMenu.Item asChild>
              <Link href="/my-list" className={itemClass}><BookmarkIcon aria-hidden="true" className="size-4" />My List</Link>
            </DropdownMenu.Item>
            <DropdownMenu.Item className={`${itemClass} cursor-pointer`} onSelect={() => void signOut()}>
              <LogOutIcon aria-hidden="true" className="size-4" />Sign out
            </DropdownMenu.Item>
            <DropdownMenu.Item className={`${itemClass} cursor-pointer`} onSelect={() => void signOut(true)}>
              <MonitorXIcon aria-hidden="true" className="size-4" />Sign out everywhere
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}
