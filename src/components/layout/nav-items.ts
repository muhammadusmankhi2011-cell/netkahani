/** Main navigation. Every href is a real page (My List sends signed-out visitors to sign-in). */
export const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/trailers", label: "Trailers" },
  { href: "/genres", label: "Genres" },
  { href: "/new-and-popular", label: "New & Popular" },
  { href: "/my-list", label: "My List" },
] as const;

/** Home matches only "/"; other items also match their sub-pages (/genres/action). */
export function isActive(href: string, pathname: string | undefined): boolean {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
