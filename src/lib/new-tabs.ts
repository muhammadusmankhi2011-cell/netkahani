/**
 * The New & Popular tabs. A plain module (not "use client"), because both
 * the server page and the client tab bar read it: a value exported from a
 * client file reaches server code as a client reference, not as the array.
 */
export const NEW_TABS = [
  { value: "popular", label: "Popular now" },
  { value: "upcoming", label: "Coming soon" },
  { value: "top-rated", label: "Top rated" },
] as const;

export type NewTab = (typeof NEW_TABS)[number]["value"];

export function parseTab(value: string | string[] | undefined): NewTab {
  const tab = Array.isArray(value) ? value[0] : value;
  return NEW_TABS.some((item) => item.value === tab) ? (tab as NewTab) : "popular";
}
