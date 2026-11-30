"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GenresMenu } from "./GenresMenu";
import { NAV_ITEMS, isActive } from "./nav-items";

const linkClass =
  "group/link relative inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-ink opacity-80 transition-opacity duration-200 ease-(--ease-out-soft) hover:opacity-100 aria-[current=page]:opacity-100 data-[state=open]:opacity-100";

/** Desktop links. An underline draws in on hover and marks the current section. */
export function NavLinks() {
  return <NavLinkList pathname={usePathname()} />;
}

/** A prerenderable shell while the current URL streams into NavLinks. */
export function NavLinksFallback() {
  return <NavLinkList />;
}

function NavLinkList({ pathname }: { pathname?: string }) {
  return (
    <ul className="hidden items-center gap-1 lg:flex">
      {NAV_ITEMS.map((item) => {
        const current = isActive(item.href, pathname);
        return (
          <li key={item.href}>
            {item.href === "/genres" ? (
              <GenresMenu active={current} linkClass={linkClass} />
            ) : (
              <Link href={item.href} aria-current={current ? "page" : undefined} className={linkClass}>
                {item.label}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-2 h-0.5 origin-left scale-x-0 rounded-full bg-ink transition-transform duration-300 ease-(--ease-out-soft) group-hover/link:scale-x-100 group-aria-[current=page]/link:scale-x-100"
                />
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
