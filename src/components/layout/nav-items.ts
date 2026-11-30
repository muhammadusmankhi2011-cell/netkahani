/** Main navigation. Routes other than "/" arrive in later milestones. */
export const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/genre", label: "Genres" },
  { href: "/#new-and-popular", label: "New & Popular" },
  { href: "/my-list", label: "My List" },
] as const;
