"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";
import { GenresMenu } from "./GenresMenu";
import { NAV_ITEMS, isActive } from "./nav-items";

const linkClass =
  "group/link relative inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-ink opacity-80 transition-[opacity,transform] duration-150 ease-(--ease-ui) hover:opacity-100 active:scale-[0.97] aria-[current=page]:opacity-100 data-[state=open]:opacity-100";

/**
 * Desktop links. Hovering draws a faint underline in from the left; the
 * current section carries a solid 2px bar that slides to the next section
 * when you navigate (motion's layoutId: the navbar stays mounted between
 * pages, so the bar can travel). Under reduced motion it jumps.
 */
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
              <GenresMenu active={current} linkClass={linkClass}>
                <HoverLine />
                {current && <CurrentBar />}
              </GenresMenu>
            ) : (
              <Link href={item.href} aria-current={current ? "page" : undefined} className={linkClass}>
                {item.label}
                <HoverLine />
                {current && <CurrentBar />}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** A faint line that draws in on hover (not on the current item, which has its bar). */
function HoverLine() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-x-3 bottom-2 h-px origin-left scale-x-0 bg-ink/50 transition-transform duration-200 ease-(--ease-ui) group-hover/link:scale-x-100 group-aria-[current=page]/link:hidden"
    />
  );
}

function CurrentBar() {
  const motionOk = useMediaQuery(MOTION_OK, true);
  return (
    <motion.span
      layoutId="nav-current"
      aria-hidden="true"
      className="absolute inset-x-3 bottom-1.5 h-0.5 rounded-full bg-ink"
      transition={{ duration: motionOk ? 0.24 : 0, ease: [0.65, 0, 0.35, 1] }}
    />
  );
}
