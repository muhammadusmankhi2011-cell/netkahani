import Link from "next/link";
import type { Metadata } from "next";
import { HomeIcon, SearchIcon } from "lucide-react";
import { FrameSprite } from "@/components/browse/frame/OrnateFrame";
import { PageHeader } from "@/components/browse/PageHeader";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = { title: "Page not found" };

/**
 * Shown for any address that doesn't exist, including unknown title ids:
 * the empty highway at dusk (illustration belongs in empty states,
 * CLAUDE.md), a line in the site's voice, and two clear ways on.
 */
export default function NotFound() {
  return (
    <>
      <FrameSprite />
      <Navbar />
      <main id="main">
        <PageHeader
          scene="truck-highway"
          title="This road doesn’t go anywhere"
          description="The page you followed doesn’t exist, or the film was taken down. Every trailer starts from the home page."
        >
          <div aria-hidden="true" className="mb-6 w-44 -rotate-3 overflow-hidden rounded-md bg-[#1b0f2a] text-center ring-2 ring-gold-soft/80">
            {/* The clapper stick claps once when the page opens, then stays shut (transform only, runs once). */}
            <div className="h-5 origin-bottom-left animate-[nk-clap_900ms_var(--ease-out-soft)_300ms_both] bg-[repeating-linear-gradient(115deg,#f3d58a_0_14px,#1b0f2a_14px_28px)]" />
            <p className="py-3 font-display text-lg font-semibold tracking-[0.18em] text-ink uppercase">Take 404</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/">
                <HomeIcon aria-hidden="true" />
                Back to the home page
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/search">
                <SearchIcon aria-hidden="true" />
                Search trailers
              </Link>
            </Button>
          </div>
        </PageHeader>
      </main>
      <Footer />
    </>
  );
}
