"use client";

import { useState, type ReactNode } from "react";
import { Tabs } from "radix-ui";
import { SegmentedTabList } from "@/components/ui/segmented";

type Panel = { value: string; label: string; content: ReactNode };

/**
 * Two or more shelves sharing one spot, switched by tabs (Family and
 * Animation on the rooftops). Only the chosen shelf is shown; the panels
 * are server-rendered and passed in, so switching is instant.
 */
export function TabbedShelf({ id, heading, description, panels }: { id: string; heading: string; description?: string; panels: Panel[] }) {
  const [value, setValue] = useState(panels[0]?.value ?? "");
  if (panels.length === 0) return null;
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="nk-defer nk-reveal scroll-mt-20">
      <Tabs.Root value={value} onValueChange={setValue}>
        <div className="gutter flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div>
            <h3 id={`${id}-heading`} className="font-display text-row-title font-semibold text-ink">{heading}</h3>
            {description && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-pretty text-ink-muted">{description}</p>}
          </div>
          <SegmentedTabList items={panels} value={value} label={heading} />
        </div>
        {panels.map((panel) => (
          // Focus lands on the shelf itself (tabIndex -1 from Radix is fine);
          // the cards inside are the real stops.
          <Tabs.Content key={panel.value} value={panel.value} className="mt-2 data-[state=active]:animate-[rise_400ms_var(--ease-out-soft)_both]">
            {panel.content}
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </section>
  );
}
