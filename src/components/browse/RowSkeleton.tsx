import { Skeleton } from "@/components/ui/skeleton";

/**
 * Placeholder for a Row while its titles load. Uses the same grid and column
 * widths as RowScroller so nothing shifts when the real cards arrive.
 */
export function RowSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="mx-(--gutter) h-7 w-40 rounded-lg" />
      <div className="gutter grid auto-cols-[40%] grid-flow-col gap-3 overflow-hidden py-4 sm:auto-cols-[27%] md:auto-cols-[21%] md:gap-4 lg:auto-cols-[15.5%] 2xl:auto-cols-[13%]">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="aspect-2/3 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
