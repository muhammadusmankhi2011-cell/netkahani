import { FrameSprite } from "@/components/browse/frame/OrnateFrame";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

// Shared frame for the browsing pages (home, genre, search, title).
export default function BrowseLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      {/* Shared SVG drawings (the ornate card frame), stamped by cards with <use>. */}
      <FrameSprite />
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
