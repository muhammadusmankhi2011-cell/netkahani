"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon } from "lucide-react";

const DEBOUNCE_MS = 350;

/**
 * Search-as-you-type. Typing waits 350ms after the last key, then updates
 * the URL (/search?q=…); the server renders the results, so they stay
 * shareable and back/forward work. Enter searches at once. While results
 * load, the old ones dim and a polite live region says "Searching…".
 */
export function SearchShell({ initialQuery, children }: { initialQuery: string; children: ReactNode }) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function go(query: string) {
    clearTimeout(timer.current);
    const q = query.trim();
    startTransition(() => router.replace(q ? `/search?q=${encodeURIComponent(q)}` : "/search", { scroll: false }));
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <>
      <form
        role="search"
        className="mt-7 max-w-2xl"
        onSubmit={(event) => {
          event.preventDefault();
          go(value);
        }}
      >
        <label htmlFor="search-query" className="sr-only">Search films and series</label>
        <div className="relative">
          <SearchIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-muted" />
          <input
            id="search-query"
            name="q"
            type="search"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              clearTimeout(timer.current);
              const next = event.target.value;
              timer.current = setTimeout(() => go(next), DEBOUNCE_MS);
            }}
            autoComplete="off"
            autoFocus
            enterKeyHint="search"
            placeholder="Search films and series, e.g. Inception"
            className="min-h-13 w-full rounded-2xl border border-ink/25 bg-surface pr-4 pl-12 text-lg text-ink placeholder:text-ink-muted focus-visible:border-ink/60"
          />
        </div>
      </form>
      <p aria-live="polite" className="sr-only">{pending ? "Searching…" : ""}</p>
      <div aria-busy={pending} className="transition-opacity duration-200 ease-(--ease-out-soft) aria-busy:opacity-50">
        {children}
      </div>
    </>
  );
}
