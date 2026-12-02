"use client";

import { createContext, Suspense, use, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { signOutAction } from "@/lib/auth/actions";
import { accountHref, addParam } from "@/lib/auth/safe-next";
import type { AccountSnapshot, AccountUser } from "@/lib/account-types";
import type { MyListItem, MyListItemInput } from "@/lib/validation/my-list";
import { PendingAdd } from "./PendingAdd";

type Status = "loading" | "signed-out" | "signed-in" | "unconfigured";

type Account = {
  status: Status;
  user: AccountUser | null;
  items: MyListItem[];
  /** Is this title on the signed-in person's list? */
  has: (item: MyListItemInput) => boolean;
  /** Add or remove. Signed out: goes to sign-in and comes back to add it. */
  toggle: (item: MyListItemInput, title: string) => Promise<void>;
  /** Re-reads the account (after signing in). */
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AccountContext = createContext<Account | null>(null);

const never = () => () => {};

export function useAccount(): Account {
  const value = use(AccountContext);
  if (!value) throw new Error("useAccount must be used inside <AccountProvider>.");
  // Parts of a page can finish loading (hydrate) after the account answer has already arrived. During that
  // first pass each of them must draw exactly what the server drew ("still finding out"), or React
  // reports a hydration mismatch. This is false while hydrating and true right after.
  const hydrated = useSyncExternalStore(never, () => true, () => false);
  if (hydrated || value.status === "unconfigured") return value;
  return { ...value, status: "loading", user: null, items: [], has: () => false };
}

const keyOf = (item: MyListItemInput) => `${item.mediaType}:${item.tmdbId}`;

/**
 * The one place that knows who is signed in and what is on their My List, shared by the header,
 * every card's My List button, the title page, the player and the My List page. It asks the server
 * once (GET /api/account) instead of once per card. Visitors with no sign-in cookie skip the request
 * entirely. `configured` comes from the server layout: no Supabase keys means a calm "not set up" state.
 */
export function AccountProvider({ configured, children }: { configured: boolean; children: ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>(configured ? "loading" : "unconfigured");
  const [user, setUser] = useState<AccountUser | null>(null);
  const [items, setItems] = useState<MyListItem[]>([]);
  const [message, setMessage] = useState<{ text: string; id: number } | null>(null);
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  const busy = useRef(new Set<string>());

  const apply = useCallback((snapshot: AccountSnapshot) => {
    setStatus(snapshot.status);
    setUser(snapshot.status === "signed-in" ? snapshot.user : null);
    setItems(snapshot.status === "signed-in" ? snapshot.items : []);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/account", { cache: "no-store" });
      apply(response.ok ? ((await response.json()) as AccountSnapshot) : { status: "signed-out" });
    } catch {
      apply({ status: "signed-out" });
    }
  }, [apply]);

  // First look: only ask the server when this browser holds a sign-in cookie.
  useEffect(() => {
    if (!configured) return;
    const hasCookie = document.cookie.split("; ").some((cookie) => cookie.startsWith("sb-"));
    // Defer so the first paint is the neutral state, then settle (a signed-out visitor makes no request).
    const timer = window.setTimeout(() => {
      if (hasCookie) void refresh();
      else apply({ status: "signed-out" });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [configured, refresh, apply]);

  const say = useCallback((text: string) => setMessage({ text, id: Date.now() }), []);
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [message]);

  const save = useCallback(
    async (item: MyListItemInput, title: string, saved: boolean) => {
      const key = keyOf(item);
      if (busy.current.has(key)) return;
      busy.current.add(key);
      const before = itemsRef.current;
      const optimistic: MyListItem = { id: `pending-${key}`, ...item, addedAt: new Date().toISOString() };
      // Optimistic: the button changes at once, and goes back if the server says no.
      setItems(saved ? before.filter((entry) => keyOf(entry) !== key) : [optimistic, ...before]);
      say(saved ? `Removed ${title} from My List` : `Added ${title} to My List`);
      try {
        const response = await fetch("/api/my-list", {
          method: saved ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        if (response.status === 401) {
          apply({ status: "signed-out" });
          throw new Error("signed out");
        }
        if (!response.ok) throw new Error(String(response.status));
        if (!saved) {
          const body = (await response.json()) as { item: MyListItem };
          setItems((current) => current.map((entry) => (keyOf(entry) === key ? body.item : entry)));
        }
      } catch {
        setItems(before);
        say(saved ? `Could not remove ${title}. Please try again.` : `Could not save ${title}. Please try again.`);
      } finally {
        busy.current.delete(key);
      }
    },
    [apply, say],
  );

  const toggle = useCallback(
    async (item: MyListItemInput, title: string) => {
      if (status === "loading") return;
      if (status !== "signed-in") {
        // Come back to this very page and add the title once the person is in.
        const here = new URL(window.location.href);
        here.searchParams.set("add", addParam(item.mediaType, item.tmdbId));
        router.push(status === "unconfigured" ? "/sign-in" : accountHref("/sign-in", `${here.pathname}${here.search}`));
        return;
      }
      await save(item, title, itemsRef.current.some((entry) => keyOf(entry) === keyOf(item)));
    },
    [router, save, status],
  );

  const addPending = useCallback(
    (item: MyListItemInput) => {
      if (!itemsRef.current.some((entry) => keyOf(entry) === keyOf(item))) void save(item, "that title", false);
    },
    [save],
  );

  const signOut = useCallback(async () => {
    await signOutAction();
    apply({ status: "signed-out" });
    router.push("/");
    router.refresh();
  }, [apply, router]);

  const value = useMemo<Account>(
    () => ({ status, user, items, has: (item) => items.some((entry) => keyOf(entry) === keyOf(item)), toggle, refresh, signOut }),
    [status, user, items, toggle, refresh, signOut],
  );

  return (
    <AccountContext value={value}>
      {children}
      {/* Reads the address, so it waits inside Suspense. */}
      <Suspense fallback={null}>
        <PendingAdd ready={status === "signed-in"} onAdd={addPending} />
      </Suspense>
      {/* Spoken and shown: the result of the last add or remove. */}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-[70] flex justify-center px-4">
        {message && (
          <p key={message.id} className="nk-board max-w-[min(32rem,100%)] animate-rise text-center text-sm tracking-[0.04em] normal-case">
            {message.text}
          </p>
        )}
      </div>
    </AccountContext>
  );
}
