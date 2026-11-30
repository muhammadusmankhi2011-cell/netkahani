"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchIcon, UserIcon } from "lucide-react";
import { MobileMenu } from "./MobileMenu";
import { isActive } from "./nav-items";

const iconLink =
  "inline-flex size-11 items-center justify-center rounded-full text-ink opacity-85 transition-[opacity,transform,background-color] duration-200 ease-(--ease-out-soft) hover:-translate-y-px hover:opacity-100 aria-[current=page]:bg-ink/12 aria-[current=page]:opacity-100";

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
      <Link href="/search" aria-label="Search titles" aria-current={isActive("/search", pathname) ? "page" : undefined} className={iconLink}>
        <SearchIcon className="size-5" aria-hidden="true" />
      </Link>
      <Link href="/signin" aria-label="Sign in (coming soon)" aria-current={isActive("/signin", pathname) ? "page" : undefined} className={iconLink}>
        <span className="flex size-8 items-center justify-center rounded-full bg-maroon ring-1 ring-ink/20">
          <UserIcon className="size-4" aria-hidden="true" />
        </span>
      </Link>
      <MobileMenu pathname={pathname} />
    </div>
  );
}
