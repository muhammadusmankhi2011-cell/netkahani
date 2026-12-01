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
