import Link from "next/link";
import type { Metadata } from "next";
import { HomeIcon } from "lucide-react";
import { FrameSprite, OrnateFrame } from "@/components/browse/frame/OrnateFrame";
import { PickArt } from "@/components/browse/picks/PickArt";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = { title: "Page not found" };

/**
 * Shown for any address that doesn't exist, including title pages until
 * Milestone 2 builds them. An empty state in the brand's own voice: a framed
 * cinema screen (illustration is allowed in empty states, CLAUDE.md) and one
 * clear way back.
 */
export default function NotFound() {
  return (
    <>
      <FrameSprite />
      <Navbar />
      <main id="main" className="gutter flex min-h-[80svh] items-center pt-28 pb-16">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-10 md:flex-row md:gap-16">
          <div aria-hidden="true" className="relative aspect-2/3 w-44 shrink-0 overflow-hidden rounded-2xl md:w-60">
            <PickArt variant={1} />
            <OrnateFrame />
          </div>
          <div className="text-center md:text-left">
            <h1 className="font-display text-section font-semibold text-balance">This story isn’t written yet</h1>
            <p className="mt-4 max-w-md leading-relaxed text-pretty text-ink-muted">
              The page you followed doesn’t exist. Title pages arrive with live film data; until then, tonight’s stories are on the home page.
            </p>
            <Button asChild className="mt-8">
              <Link href="/">
                <HomeIcon aria-hidden="true" />
                Go to the home page
              </Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
