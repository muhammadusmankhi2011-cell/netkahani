import Link from "next/link";
import { SearchIcon, UserIcon } from "lucide-react";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { NavbarShell } from "./NavbarShell";
import { NavLinks } from "./NavLinks";

const iconLink =
  "inline-flex size-11 items-center justify-center rounded-full text-ink opacity-85 transition-[opacity,transform] duration-200 ease-(--ease-out-soft) hover:-translate-y-px hover:opacity-100";

export function Navbar() {
  return (
    <NavbarShell>
      <nav aria-label="Main" className="gutter flex h-16 items-center gap-4 md:h-18 md:gap-8">
        <Logo />
        <NavLinks />
        <div className="ml-auto flex items-center gap-1">
          <Link href="/search" aria-label="Search titles" className={iconLink}>
            <SearchIcon className="size-5" aria-hidden="true" />
          </Link>
          <Link href="/login" aria-label="Sign in" className={iconLink}>
            <span className="flex size-8 items-center justify-center rounded-full bg-maroon ring-1 ring-gold/40">
              <UserIcon className="size-4" aria-hidden="true" />
            </span>
          </Link>
          <MobileMenu />
        </div>
      </nav>
    </NavbarShell>
  );
}
