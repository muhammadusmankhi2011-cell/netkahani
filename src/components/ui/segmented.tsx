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

const track = "relative inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-surface/80 p-1 ring-1 ring-ink/10 scrollbar-none";
const option =
  "relative isolate inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold whitespace-nowrap text-ink opacity-75 transition-opacity duration-200 ease-(--ease-ui) hover:opacity-100 data-[active=true]:text-midnight data-[active=true]:opacity-100 sm:px-5";

function Pill({ group }: { group: string }) {
  const motionOk = useMediaQuery(MOTION_OK, true);
  return (
    <motion.span
      layoutId={`seg-${group}`}
      aria-hidden="true"
      className="absolute inset-0 -z-10 rounded-full bg-ink shadow-[0_6px_16px_-8px_rgb(0_0_0/0.8)]"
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
