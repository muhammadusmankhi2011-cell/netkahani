"use client";

import { useCallback, useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The sideways-scrolling list inside a Row. CSS does the real work
 * (scroll-snap, touch swipe); this adds the two arrow buttons and arrow-key
 * movement between cards. The cards themselves stay server-rendered: they
 * arrive as `children` (the row's <li> items).
 */
// Card widths per breakpoint for poster rows; wider rows (Top 10, Coming
// soon) pass their own.
const POSTER_COLS = "auto-cols-[40%] sm:auto-cols-[27%] md:auto-cols-[21%] lg:auto-cols-[15.5%] 2xl:auto-cols-[13%]";

export function RowScroller({ label, cols = POSTER_COLS, children }: { label: string; cols?: string; children: ReactNode }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: false });

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    // 4px of slack absorbs sub-pixel rounding at the very ends.
    setEdges({
      atStart: list.scrollLeft <= 4,
      atEnd: list.scrollLeft + list.clientWidth >= list.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let frame = 0;
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => ((frame = 0), measure()));
    };
    const resize = new ResizeObserver(measure);
    resize.observe(list);
    list.addEventListener("scroll", onScroll, { passive: true });
    measure();
    return () => {
      list.removeEventListener("scroll", onScroll);
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [measure]);

  // A button that reaches its end becomes disabled; if it had keyboard focus,
  // the browser would drop focus to the page. Hand it to the other arrow.
  const backRef = useRef<HTMLButtonElement>(null);
  const forwardRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const active = document.activeElement;
    if (edges.atEnd && active === forwardRef.current) backRef.current?.focus();
    if (edges.atStart && active === backRef.current) forwardRef.current?.focus();
  }, [edges]);

  // One click moves about a screenful; snap points then line the cards up.
  const page = (direction: 1 | -1) => {
    const list = listRef.current;
    if (!list) return;
    list.scrollBy({
      left: direction * list.clientWidth * 0.85,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  // Left/Right arrows move focus card to card; Home/End jump to the ends.
  // Tab still works as normal, so this is a shortcut, not a trap.
  // Tab into a card that is partly off-screen: mandatory scroll-snap can stop
  // the browser from scrolling it into view, so do it here. scrollIntoView
  // respects the row's scroll-padding, so the card lands on the gutter.
  const onFocus = (event: FocusEvent<HTMLUListElement>) => {
    const card = event.target.closest("li");
    const list = listRef.current;
    if (!card || !list) return;
    const c = card.getBoundingClientRect();
    const l = list.getBoundingClientRect();
    if (c.left < l.left || c.right > l.right) {
      card.scrollIntoView({ block: "nearest", inline: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity };
    if (!(event.key in keys)) return;
    // One link per card: the poster link inside each list item.
    const links = Array.from(event.currentTarget.querySelectorAll<HTMLLIElement>(":scope > li"))
      .map((li) => li.querySelector<HTMLAnchorElement>("a[href]"))
      .filter((link): link is HTMLAnchorElement => link !== null);
    const current = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (current === -1) return;
    const step = keys[event.key];
    const next = Number.isFinite(step) ? current + step : step < 0 ? 0 : links.length - 1;
    const target = links[Math.max(0, Math.min(links.length - 1, next))];
    event.preventDefault();
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <div className="group/row relative">
      <ul
        ref={listRef}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        // Vertical padding gives the hover scale and focus ring room, since a
        // scroll container clips on both axes.
        className={`gutter scrollbar-none grid snap-x snap-mandatory scroll-px-(--gutter) grid-flow-col gap-3 overflow-x-auto overscroll-x-contain py-4 md:gap-4 ${cols}`}
      >
        {children}
      </ul>
      <ArrowButton ref={backRef} side="left" label={`Scroll ${label} back`} hidden={edges.atStart} onClick={() => page(-1)} />
      <ArrowButton ref={forwardRef} side="right" label={`Scroll ${label} forward`} hidden={edges.atEnd} onClick={() => page(1)} />
    </div>
  );
}

type ArrowButtonProps = {
  ref: RefObject<HTMLButtonElement | null>;
  side: "left" | "right";
  label: string;
  hidden: boolean;
  onClick: () => void;
};

/**
 * Sits in the side margin over a midnight fade. Shown on pointer devices when
 * the row is hovered or has keyboard focus; touch screens swipe instead.
 */
function ArrowButton({ ref, side, label, hidden, onClick }: ArrowButtonProps) {
  const Icon = side === "left" ? ChevronLeftIcon : ChevronRightIcon;
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={hidden}
      className={`absolute inset-y-4 z-20 hidden w-(--gutter) min-w-11 items-center justify-center text-ink opacity-0 transition-opacity duration-200 ease-(--ease-out-soft) pointer-fine:flex group-hover/row:opacity-100 group-focus-within/row:opacity-100 focus-visible:opacity-100 disabled:pointer-events-none disabled:opacity-0! ${
        side === "left"
          ? "left-0 rounded-r-xl bg-linear-to-r from-midnight/90 to-midnight/40"
          : "right-0 rounded-l-xl bg-linear-to-l from-midnight/90 to-midnight/40"
      }`}
    >
      <Icon className="size-8 transition-transform duration-200 ease-(--ease-out-soft) group-hover/row:scale-110" aria-hidden="true" />
    </button>
  );
}
