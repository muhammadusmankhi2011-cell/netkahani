import type { MyListItem } from "@/lib/validation/my-list";

export type AccountUser = { email: string | null; name: string | null };

/** What GET /api/account returns. */
export type AccountSnapshot =
  | { status: "unconfigured" }
  | { status: "signed-out" }
  | { status: "signed-in"; user: AccountUser; items: MyListItem[]; listError?: boolean };
