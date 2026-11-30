import { Suspense } from "react";
import { Logo } from "./Logo";
import { NavActions, NavActionsFallback } from "./NavActions";
import { NavbarShell } from "./NavbarShell";
import { NavLinks, NavLinksFallback } from "./NavLinks";

export function Navbar() {
  return (
    <NavbarShell>
      <nav aria-label="Main" className="gutter flex h-16 items-center gap-4 md:h-18 lg:gap-8">
        <Logo />
        <Suspense fallback={<NavLinksFallback />}>
          <NavLinks />
        </Suspense>
        <Suspense fallback={<NavActionsFallback />}>
          <NavActions />
        </Suspense>
      </nav>
    </NavbarShell>
  );
}
