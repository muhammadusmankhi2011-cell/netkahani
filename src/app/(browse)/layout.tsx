import { ViewTransition } from "react";
import { FrameSprite } from "@/components/browse/frame/OrnateFrame";
import { PlayerProvider } from "@/components/browse/player/PlayerProvider";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

// Shared frame for the browsing pages (home, genre, search, title).
export default function BrowseLayout({ children }: LayoutProps<"/">) {
  return (
    // One trailer player for every page in this group (see PlayerProvider).
    <PlayerProvider>
      {/* Shared SVG drawings (the ornate card frame), stamped by cards with <use>. */}
      <FrameSprite />
      <Navbar />
      {/* Page changes crossfade (View Transitions API; browsers without it just switch). */}
      <main id="main">
        {/* One wrapper element: a page is often several siblings, and a transition
            that wraps siblings stamps the same name on each of them. */}
        <ViewTransition default="nk-fade">
          <div>{children}</div>
        </ViewTransition>
      </main>
      <Footer />
    </PlayerProvider>
  );
}
