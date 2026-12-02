"use client";

import { useId } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Tabs } from "radix-ui";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";

/**
 * One segmented control for the whole site, in two flavours that look the
 * same: tabs (Radix: arrow keys move between them, the panel swaps) and
 * links (sort options that each have their own URL). The current option
 * sits on an ink pill that slides to the next one (motion's layoutId moves
 * it with a transform, 240ms on taste-skill's travel curve). Under reduced
 * motion the pill jumps.
 */

type Item = { value: string; label: string };

// The track is a dark trough set into the page; the current option is a light plaque sliding along it.
const track = "relative inline-flex max-w-full gap-1 overflow-x-auto rounded-[3px] bg-[#0c1124] p-1 shadow-[inset_0_2px_3px_rgb(0_0_0/0.55),inset_0_0_0_1px_rgb(244_239_230/0.14)] scrollbar-none";
const option =
  "relative isolate inline-flex min-h-11 shrink-0 items-center px-4 text-sm font-semibold tracking-[0.04em] whitespace-nowrap text-ink opacity-75 transition-opacity duration-150 ease-(--ease-ui) hover:opacity-100 active:translate-y-px data-[active=true]:text-midnight data-[active=true]:opacity-100 sm:px-5";

function Pill({ group }: { group: string }) {
  const motionOk = useMediaQuery(MOTION_OK, true);
  return (
    <motion.span
      layoutId={`seg-${group}`}
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-linear-to-b from-ink to-[#d9d2c4] shadow-[inset_0_1px_0_#fff] [clip-path:polygon(7px_0,calc(100%-7px)_0,100%_7px,100%_calc(100%-7px),calc(100%-7px)_100%,7px_100%,0_calc(100%-7px),0_7px)]"
      transition={{ duration: motionOk ? 0.24 : 0, ease: [0.65, 0, 0.35, 1] }}
    />
  );
}

/** Tabs: put inside a Radix <Tabs.Root>; pass the selected value. */
export function SegmentedTabList({ items, value, label }: { items: Item[]; value: string; label: string }) {
  const group = useId();
  return (
    <Tabs.List aria-label={label} className={track}>
      {items.map((item) => (
        <Tabs.Trigger key={item.value} value={item.value} data-active={item.value === value} className={option}>
          {item.value === value && <Pill group={group} />}
          {item.label}
        </Tabs.Trigger>
      ))}
    </Tabs.List>
  );
}

/** Links: each option is its own URL (back/forward and sharing work). */
export function SegmentedLinks({ items, value, label }: { items: Array<Item & { href: string }>; value: string; label: string }) {
  const group = useId();
  return (
    <nav aria-label={label}>
      <ul className={track}>
        {items.map((item) => (
          <li key={item.value}>
            <Link
              href={item.href}
              scroll={false}
              aria-current={item.value === value ? "true" : undefined}
              data-active={item.value === value}
              className={option}
            >
              {item.value === value && <Pill group={group} />}
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
