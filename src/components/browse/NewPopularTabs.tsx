"use client";

import { useOptimistic, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Tabs } from "radix-ui";
import { SegmentedTabList } from "@/components/ui/segmented";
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
    <Tabs.Root value={selected} onValueChange={choose}>
      <SegmentedTabList items={[...NEW_TABS]} value={selected} label="New and popular lists" />
      <Tabs.Content
        value={selected}
        aria-busy={pending}
        className="mt-10 transition-opacity duration-200 ease-(--ease-ui) aria-busy:opacity-50"
      >
        {children}
      </Tabs.Content>
    </Tabs.Root>
  );
}
