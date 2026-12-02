"use client";

import { usePathname } from "next/navigation";
import { AccountMenu } from "@/components/account/AccountMenu";
import { MobileMenu } from "./MobileMenu";
import { NavSearch } from "./NavSearch";
import { isActive } from "./nav-items";

/** Right side of the navbar: Search, the account control (Sign in, or the account menu) and the phone menu. */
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
      <AccountMenu pathname={pathname} />
      <MobileMenu pathname={pathname} />
    </div>
  );
}
