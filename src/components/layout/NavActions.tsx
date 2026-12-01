"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserIcon } from "lucide-react";
import { MobileMenu } from "./MobileMenu";
import { NavSearch } from "./NavSearch";
import { isActive } from "./nav-items";

const iconLink =
  "inline-flex size-11 items-center justify-center rounded-full text-ink opacity-85 transition-[opacity,transform] duration-150 ease-(--ease-ui) hover:-translate-y-px hover:opacity-100 active:translate-y-0 active:scale-95 aria-[current=page]:bg-ink/12 aria-[current=page]:opacity-100";

/** Right side of the navbar: Search, Sign in (a "coming soon" page) and the phone menu. */
export function NavActions() {
  return <NavActionList pathname={usePathname()} />;
}

/** Prerenderable shell while the current URL streams in. */
export function NavActionsFallback() {
  return <NavActionList />;
}

function NavActionList({ pathname }: { pathname?: string }) {
  return (
    <div className="ml-auto flex items-center gap-1">
      <NavSearch onSearchPage={isActive("/search", pathname)} />
      <Link href="/signin" aria-label="Sign in (coming soon)" aria-current={isActive("/signin", pathname) ? "page" : undefined} className={iconLink}>
        <span className="flex size-8 items-center justify-center rounded-full bg-maroon ring-1 ring-ink/20">
          <UserIcon className="size-4" aria-hidden="true" />
        </span>
      </Link>
      <MobileMenu pathname={pathname} />
    </div>
  );
}
