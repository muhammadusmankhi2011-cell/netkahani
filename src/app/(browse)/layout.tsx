// Shared frame for the browsing pages (home, genre, search, title).
// The navbar and footer are added here in later Milestone 1 commits.
export default function BrowseLayout({ children }: LayoutProps<"/">) {
  return <main id="main">{children}</main>;
}
