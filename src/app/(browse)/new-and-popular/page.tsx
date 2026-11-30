import { Suspense } from "react";
import type { Metadata } from "next";
import { NewPopularTabs } from "@/components/browse/NewPopularTabs";
import { TitleGrid } from "@/components/browse/TitleGrid";
import { UpcomingList } from "@/components/browse/UpcomingList";
import { NEW_TABS, parseTab, type NewTab } from "@/lib/new-tabs";
import { getPopularPage, getTopRatedPage, getUpcomingWithTrailers } from "@/lib/tmdb-browse";

export const metadata: Metadata = {
  title: "New & Popular",
  description: "What everyone is watching, what opens soon, and the best-rated films, each with its trailer.",
};

type Props = { searchParams: Promise<{ tab?: string | string[] }> };

export default function NewAndPopularPage({ searchParams }: Props) {
  return (
    <section className="gutter mx-auto max-w-7xl pt-28 pb-20 sm:pt-32">
      <h1 className="font-display text-hero font-semibold text-balance text-ink">New & Popular</h1>
      <p className="mt-4 max-w-xl leading-relaxed text-pretty text-ink-muted">
        What everyone is watching this week, what opens next, and the films people rate highest.
      </p>
      <Suspense fallback={<PanelSkeleton />}>
        <TabsWithPanel searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function TabsWithPanel({ searchParams }: Props) {
  const tab = parseTab((await searchParams).tab);
  return (
    <NewPopularTabs tab={tab}>
      <Panel tab={tab} />
    </NewPopularTabs>
  );
}

async function Panel({ tab }: { tab: NewTab }) {
  if (tab === "upcoming") return <UpcomingList items={await getUpcomingWithTrailers()} />;
  const page = tab === "top-rated" ? await getTopRatedPage() : await getPopularPage();
  if (page.titles.length === 0) return <p className="text-ink-muted">This list didn’t load. Refresh the page to try again.</p>;
  return <TitleGrid titles={page.titles} badge={tab === "top-rated" ? "rating" : undefined} />;
}

function PanelSkeleton() {
  return (
    <div className="mt-8" aria-busy="true">
      <div className="flex gap-2">
        {NEW_TABS.map((item) => <div key={item.value} className="h-11 w-32 animate-pulse rounded-full bg-surface" />)}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 12 }, (_, i) => <div key={i} className="aspect-2/3 animate-pulse rounded-xl bg-surface" />)}
      </div>
    </div>
  );
}
