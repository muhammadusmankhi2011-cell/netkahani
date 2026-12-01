"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SearchIcon } from "lucide-react";

const iconButton =
  "relative z-10 inline-flex size-11 items-center justify-center rounded-full text-ink opacity-85 transition-[opacity,transform] duration-150 ease-(--ease-ui) hover:opacity-100 active:scale-95 aria-[current=page]:bg-ink/12 aria-[current=page]:opacity-100";

/**
 * The navbar's search. On wide screens the icon opens a field that grows
 * out of it to the left (scale and fade from the icon's side, transform and
 * opacity only); Enter goes to the results page, Escape or leaving it empty
 * closes it and puts focus back on the icon. On the search page itself, and
 * on smaller screens, the icon simply links to /search.
 */
export function NavSearch({ onSearchPage }: { onSearchPage: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const close = (returnFocus: boolean) => {
    setOpen(false);
    setValue("");
    if (returnFocus) button.current?.focus();
  };

  const link = (
    <Link href="/search" aria-label="Search titles" aria-current={onSearchPage ? "page" : undefined} className={iconButton}>
      <SearchIcon className="size-5" aria-hidden="true" />
    </Link>
  );
  if (onSearchPage) return link;

  return (
    <>
      <span className="lg:hidden">{link}</span>
      <div className="relative hidden lg:block">
        <form
          role="search"
          aria-hidden={!open}
          inert={!open}
          onSubmit={(event) => {
            event.preventDefault();
            const q = value.trim();
            if (!q) return;
            router.push(`/search?q=${encodeURIComponent(q)}`);
            close(false);
          }}
          className={`absolute top-1/2 right-0 w-72 -translate-y-1/2 origin-right transition-[opacity,transform] duration-200 ease-(--ease-ui) ${
            open ? "scale-x-100 opacity-100" : "pointer-events-none scale-x-50 opacity-0"
          }`}
        >
          <label htmlFor="nav-search" className="sr-only">Search films and series</label>
          <input
            ref={input}
            id="nav-search"
            type="search"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") close(true);
            }}
            onBlur={() => {
              if (!value.trim()) setOpen(false);
            }}
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Search films and series"
            className="nk-field h-11 w-full rounded-full pr-12 pl-5 text-sm"
          />
        </form>
        <button
          ref={button}
          type="button"
          aria-label={open ? "Search (type, then press Enter)" : "Open search"}
          aria-expanded={open}
          aria-controls="nav-search"
          onClick={() => (open && value.trim() ? router.push(`/search?q=${encodeURIComponent(value.trim())}`) : setOpen(true))}
          className={iconButton}
        >
          <SearchIcon className="size-5" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
