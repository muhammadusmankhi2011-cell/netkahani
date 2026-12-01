"use client";

import { createContext, use, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon, XIcon } from "lucide-react";

const DEBOUNCE_MS = 350;

/**
 * Search-as-you-type, in three pieces so the field can sit in the page
 * header while the results stay server-rendered below it:
 * - SearchProvider holds the "searching" state and the URL update,
 * - SearchField is the input (typing waits 350ms, Enter searches at once),
 * - SearchResults dims the old results while new ones load.
 * The URL (/search?q=…) is the source of truth: results are shareable and
 * back/forward work. A polite live region says "Searching…".
 */
type Ctx = { pending: boolean; go: (query: string) => void };
const SearchContext = createContext<Ctx | null>(null);

function useSearch(): Ctx {
  const value = use(SearchContext);
  if (!value) throw new Error("Search pieces must sit inside <SearchProvider>.");
  return value;
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const go = (query: string) => {
    const q = query.trim();
    startTransition(() => router.replace(q ? `/search?q=${encodeURIComponent(q)}` : "/search", { scroll: false }));
  };
  return (
    <SearchContext value={{ pending, go }}>
      {children}
      <p aria-live="polite" className="sr-only">{pending ? "Searching…" : ""}</p>
    </SearchContext>
  );
}

export function SearchField({ initialQuery }: { initialQuery: string }) {
  const { go, pending } = useSearch();
  const [value, setValue] = useState(initialQuery);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const change = (next: string) => {
    setValue(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go(next), DEBOUNCE_MS);
  };

  return (
    <form
      role="search"
      className="max-w-2xl"
      onSubmit={(event) => {
        event.preventDefault();
        clearTimeout(timer.current);
        go(value);
      }}
    >
      <label htmlFor="search-query" className="sr-only">Search films and series</label>
      <div className="group/field relative">
        <SearchIcon aria-hidden="true" className={`pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-ink-muted transition-opacity duration-200 ${pending ? "opacity-40" : ""}`} />
        <input
          ref={input}
          id="search-query"
          name="q"
          type="search"
          value={value}
          onChange={(event) => change(event.target.value)}
          autoComplete="off"
          autoFocus
          enterKeyHint="search"
          placeholder="Search films and series, e.g. Inception"
          className="nk-field min-h-15 w-full rounded-2xl pr-14 pl-14 text-lg"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              change("");
              input.current?.focus();
            }}
            className="absolute top-1/2 right-2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-ink opacity-70 transition-opacity duration-150 ease-(--ease-ui) hover:opacity-100 active:scale-95"
          >
            <XIcon aria-hidden="true" className="size-5" />
          </button>
        )}
      </div>
    </form>
  );
}

export function SearchResults({ children }: { children: ReactNode }) {
  const { pending } = useSearch();
  return (
    <div aria-busy={pending} className="transition-opacity duration-200 ease-(--ease-ui) aria-busy:opacity-50">
      {children}
    </div>
  );
}
