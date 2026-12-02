import type { MyListItem } from "@/lib/validation/my-list";

export type AccountUser = { email: string; name: string };

/** What GET /api/account returns. */
export type AccountSnapshot = { status: "signed-out" } | { status: "signed-in"; user: AccountUser; items: MyListItem[] };
