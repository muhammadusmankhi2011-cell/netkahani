import { PageHeaderSkeleton } from "@/components/browse/PageHeader";
import { RowSkeleton } from "@/components/browse/RowSkeleton";

// Shown while a browse page's data loads. The same shape as the pages: a
// header, then shelves, with a soft light sweeping across (.nk-skeleton),
// so nothing jumps when the content arrives.
export default function BrowseLoading() {
  return (
    <div role="status">
      <span className="sr-only">Loading titles…</span>
      <PageHeaderSkeleton />
      <div className="flex flex-col gap-(--space-block) pb-16">
        <RowSkeleton />
        <RowSkeleton />
      </div>
    </div>
  );
}
