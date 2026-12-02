import { Suspense } from "react";
import type { Metadata } from "next";
import { ChapterRail } from "@/components/browse/ChapterRail";
import { NewPopularTabs } from "@/components/browse/NewPopularTabs";
import { PageHeader } from "@/components/browse/PageHeader";
import { TitleGrid, TitleGridSkeleton } from "@/components/browse/TitleGrid";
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
    <>
      <ChapterRail items={[{ id: "top", label: "New & Popular" }, { id: "lists", label: "The lists" }]} label="Chapters of New and Popular" />
      <PageHeader
        id="top"
        scene="rain-neon"
        title="New & Popular"
        description="What everyone is watching this week, what opens next, and the films people rate highest."
      />
      <section id="lists" aria-label="Lists" className="nk-scrub gutter mx-auto max-w-[1600px] scroll-mt-20 pt-2">
        <Suspense fallback={<PanelSkeleton />}>
          <TabsWithPanel searchParams={searchParams} />
        </Suspense>
      </section>
    </>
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
    <div role="status">
      <span className="sr-only">Loading the list…</span>
      <div aria-hidden="true" className="flex w-fit gap-1 rounded-full bg-surface/80 p-1 ring-1 ring-ink/10">
        {NEW_TABS.map((item) => <div key={item.value} className="nk-skeleton h-11 w-28 rounded-full" />)}
      </div>
      <div className="mt-10">
        <TitleGridSkeleton />
      </div>
    </div>
  );
}
