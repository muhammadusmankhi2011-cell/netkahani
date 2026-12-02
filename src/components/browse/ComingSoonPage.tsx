import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "./PageHeader";

/**
 * Shared screen for account features that are intentionally not built yet
 * (Sign in, My List). The rooftops scene, a plain line about what is coming,
 * a ticket stub that rocks gently (the page's one slow living piece: it
 * stops in the low quality tier and under reduced motion), and a way back
 * to browsing.
 */
export function ComingSoonPage({ title, description, ticket }: { title: string; description: string; ticket: string }) {
  return (
    <PageHeader scene="rooftop-kites" title={title} description={description}>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
        <Button asChild variant="secondary">
          <Link href="/">Browse trailers</Link>
        </Button>
        <div aria-hidden="true" className="nk-loop origin-top animate-[nk-ticket-rock_6s_var(--ease-in-out-soft)_infinite] rounded-md bg-gold-soft px-6 py-3 text-center font-display text-sm leading-tight font-semibold tracking-[0.18em] text-[#2a1230] uppercase shadow-[0_14px_24px_-10px_rgb(0_0_0/0.7)] [mask-image:radial-gradient(circle_8px_at_0_50%,transparent_98%,black),radial-gradient(circle_8px_at_100%_50%,transparent_98%,black)] [mask-composite:intersect]">
          Admit one
          <span className="block text-xs tracking-[0.3em] opacity-70">{ticket}</span>
        </div>
      </div>
    </PageHeader>
  );
}
