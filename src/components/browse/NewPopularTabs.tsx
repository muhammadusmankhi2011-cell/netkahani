"use client";

import { useOptimistic, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Tabs } from "radix-ui";
import { NEW_TABS, type NewTab } from "@/lib/new-tabs";

/**
 * Tabs for New & Popular. Radix gives the keyboard behaviour (arrow keys
 * move between tabs, Home/End jump); the chosen tab is written to the URL
 * (?tab=upcoming), so back/forward and shared links land on the same tab.
 * The server renders only the active panel (`children`); while the next one
 * loads, the old panel dims instead of disappearing.
 */
export function NewPopularTabs({ tab, children }: { tab: NewTab; children: ReactNode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useOptimistic(tab);

  function choose(value: string) {
    startTransition(() => {
      setSelected(value as NewTab);
      router.push(value === "popular" ? "/new-and-popular" : `/new-and-popular?tab=${value}`, { scroll: false });
    });
  }

  return (
    <Tabs.Root value={selected} onValueChange={choose} className="mt-8">
      <Tabs.List aria-label="New and popular lists" className="scrollbar-none flex gap-2 overflow-x-auto pb-1">
        {NEW_TABS.map((item) => (
          <Tabs.Trigger
            key={item.value}
            value={item.value}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-ink/25 px-5 text-sm font-medium text-ink/85 transition-[background-color,border-color,color] duration-200 ease-(--ease-out-soft) hover:border-ink/50 data-[state=active]:border-ink data-[state=active]:bg-ink data-[state=active]:text-midnight"
          >
            {item.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      <Tabs.Content
        value={selected}
        aria-busy={pending}
        className="mt-8 transition-opacity duration-200 ease-(--ease-out-soft) aria-busy:opacity-50"
      >
        {children}
      </Tabs.Content>
    </Tabs.Root>
  );
}
