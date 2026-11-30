"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "./nav-items";

/** Desktop links. A gold underline draws in on hover and marks the current page. */
export function NavLinks() {
  const pathname = usePathname();

  return <NavLinkList pathname={pathname} />;
}

/** A prerenderable shell while the current URL streams into NavLinks. */
export function NavLinksFallback() {
  return <NavLinkList />;
}

function NavLinkList({ pathname }: { pathname?: string }) {
  return (
    <ul className="hidden items-center gap-1 md:flex">
      {NAV_ITEMS.map((item) => {
        const current = item.href === pathname;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={current ? "page" : undefined}
              className="group/link relative inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-ink opacity-80 transition-opacity duration-200 ease-(--ease-out-soft) hover:opacity-100 aria-[current=page]:opacity-100"
            >
              {item.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-3 bottom-2 h-0.5 origin-left scale-x-0 rounded-full bg-ink transition-transform duration-300 ease-(--ease-out-soft) group-hover/link:scale-x-100 group-aria-[current=page]/link:scale-x-100"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
