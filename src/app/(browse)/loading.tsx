import { RowSkeleton } from "@/components/browse/RowSkeleton";

// Shown while a browse page's data loads (live TMDB data from Milestone 2).
// Mirrors the page's shape (a hero-height block, then rows) to avoid layout shift.
export default function BrowseLoading() {
  return (
    <div role="status">
      <span className="sr-only">Loading titles…</span>
      <div aria-hidden="true" className="h-[min(58svh,480px)] bg-linear-to-b from-surface to-midnight lg:h-[92svh] lg:max-h-[1080px] lg:min-h-[640px]" />
      <div className="flex flex-col gap-6 pb-16 md:gap-8 lg:-mt-32">
        <RowSkeleton />
        <RowSkeleton />
      </div>
    </div>
  );
}
