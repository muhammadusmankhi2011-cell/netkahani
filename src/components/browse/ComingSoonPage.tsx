import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Shared interim screen for account features that are intentionally not built yet. */
export function ComingSoonPage({ title, description }: { title: string; description: string }) {
  return (
    <section className="gutter flex min-h-[70svh] items-center justify-center py-28 text-center">
      {/* No Urdu accent here: CLAUDE.md keeps کہانی to the logo and hero. */}
      <div className="max-w-xl rounded-2xl border border-ink/15 bg-surface/80 px-6 py-10 sm:px-10">
        <h1 className="font-display text-section font-semibold text-ink">{title}</h1>
        <p className="mt-4 leading-relaxed text-pretty text-ink-muted">{description}</p>
        <Button asChild variant="secondary" className="mt-7">
          <Link href="/">Browse trailers</Link>
        </Button>
      </div>
    </section>
  );
}
