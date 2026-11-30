import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

// Shared frame for the browsing pages (home, genre, search, title).
export default function BrowseLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
