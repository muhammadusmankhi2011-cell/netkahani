import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Shared interim screen for account features that are intentionally not built yet. */
export function ComingSoonPage({ title, description }: { title: string; description: string }) {
  return (
    <section className="gutter flex min-h-[70svh] items-center justify-center py-28 text-center">
      <div className="max-w-xl rounded-2xl border border-gold/30 bg-surface/80 px-6 py-10 shadow-[0_0_0_5px_rgb(230_180_80/0.06)] sm:px-10">
        <p className="font-urdu text-4xl leading-[1.7] text-gold-soft" aria-hidden="true">کہانی</p>
        <h1 className="mt-2 font-display text-section font-semibold text-ink">{title}</h1>
        <p className="mt-4 leading-relaxed text-pretty text-ink-muted">{description}</p>
        <Button asChild variant="secondary" className="mt-7">
          <Link href="/">Browse trailers</Link>
        </Button>
      </div>
    </section>
  );
}
