"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll } from "motion/react";

/**
 * The side rail: a strip of film down the right edge of long pages, one
 * frame per chapter of the page. It does three jobs:
 *   - shows where you are (the current frame glows gold, the frames you have
 *     passed are filled, and the whole strip fills as the page scrolls),
 *   - jumps to a chapter when you click or press Enter on its frame (smooth,
 *     or instant when the visitor asked for less motion),
 *   - names the chapter on a ticket stub that slides out on hover or focus.
 *
 * How it knows where you are: an IntersectionObserver watching a thin line
 * across the screen (45% down). Every chapter that crosses the line counts;
 * the last one in page order wins. It only runs when a chapter enters or
 * leaves the line, not on every scroll event.
 *
 * A chapter is found by `data-rail="<id>"` (the visible one, so a piece that
 * only exists in one layout can share a name with its replacement in the
 * other) or by plain `id`. Chapters a page left out (empty data) are dropped
 * from the strip. Wide screens only; below 1280px the strip becomes a thin
 * progress line along the top edge, so the page's edge stays its own.
 */
export type RailItem = { id: string; label: string };

const LINE = 0.45;

function find(id: string): HTMLElement | null {
  const tagged = [...document.querySelectorAll<HTMLElement>(`[data-rail="${id}"]`)].find((el) => el.getClientRects().length > 0);
  return tagged ?? document.getElementById(id);
}

export function ChapterRail({ items, label = "Chapters on this page" }: { items: RailItem[]; label?: string }) {
  const [present, setPresent] = useState(items);
  const [current, setCurrent] = useState(0);
  const { scrollYProgress } = useScroll();
  const refs = useRef(new Map<string, HTMLElement>());

  useEffect(() => {
    let observer: IntersectionObserver | undefined;
    const setup = () => {
      observer?.disconnect();
      refs.current.clear();
      const found = items.filter((item) => {
        const el = find(item.id);
        if (el) refs.current.set(item.id, el);
        return el;
      });
      setPresent((old) => (old.length === found.length && old.every((o, i) => o.id === found[i].id) ? old : found));
      const live = new Set<string>();
      const choose = () => {
        let best = -1;
        found.forEach((item, i) => live.has(item.id) && (best = i));
        if (best >= 0) setCurrent(best);
      };
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const id = (entry.target as HTMLElement).dataset.railId!;
            if (entry.isIntersecting) live.add(id);
            else live.delete(id);
          }
          choose();
        },
        { rootMargin: `-${LINE * 100}% 0px -${(1 - LINE) * 100}% 0px` },
      );
      found.forEach((item) => {
        const el = refs.current.get(item.id)!;
        el.dataset.railId = item.id;
        observer!.observe(el);
      });
    };
    setup();
    // Sections that stream in after this component (a title's cast, say) are not in the page yet at the
    // first look, so look again a few times while the page settles.
    const retries = [500, 1500, 4000].map((ms) => window.setTimeout(setup, ms));
    // Layout switches (a window resize, the motion setting) change which piece is the visible one.
    let timer = 0;
    const again = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(setup, 200);
    };
    window.addEventListener("resize", again);
    return () => {
      observer?.disconnect();
      retries.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(timer);
      window.removeEventListener("resize", again);
    };
  }, [items]);

  const go = (item: RailItem) => (event: React.MouseEvent) => {
    const el = refs.current.get(item.id) ?? find(item.id);
    if (!el) return;
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduce ? "auto" : "smooth";
    if (el.hasAttribute("data-rail-line")) {
      // A marker inside a tall pinned track: put its top edge on the reading line.
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - LINE * window.innerHeight + 2, behavior });
    } else {
      el.scrollIntoView({ block: "start", behavior });
    }
    el.focus?.({ preventScroll: true });
  };

  return (
    <>
      {/* One chapter needs no map. */}
      <nav aria-label={label} className={`fixed top-1/2 right-2 z-40 hidden -translate-y-1/2 ${present.length > 1 ? "xl:block" : ""}`}>
        <ol className="relative flex w-7 flex-col items-center gap-px rounded-[5px] bg-[#120a1c]/90 px-px py-1.5 ring-1 ring-ink/15">
          {/* Sprocket holes down both edges. */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-1 left-[3px] w-[3px] bg-[repeating-linear-gradient(to_bottom,transparent_0_5px,rgb(244_239_230/0.28)_5px_9px)]" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-1 right-[3px] w-[3px] bg-[repeating-linear-gradient(to_bottom,transparent_0_5px,rgb(244_239_230/0.28)_5px_9px)]" />
          {present.map((item, i) => {
            const here = i === current;
            const passed = i < current;
            return (
              <li key={item.id} className="relative">
                <a
                  href={`#${item.id}`}
                  onClick={go(item)}
                  aria-current={here ? "location" : undefined}
                  className="group/frame relative flex h-8 w-6 items-center justify-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <span className="sr-only">{item.label}</span>
                  {/* The frame: hollow ahead of you, filled once passed, gold and lit where you are. */}
                  <span
                    aria-hidden="true"
                    className={`block h-5 w-3 rounded-[2px] ring-1 transition-[background-color,box-shadow] duration-200 ease-(--ease-ui) motion-reduce:transition-none ${
                      here ? "bg-gold shadow-[0_0_10px_2px_rgb(230_180_80/0.6)] ring-gold" : passed ? "bg-gold/55 ring-gold/60" : "bg-transparent ring-ink/40 group-hover/frame:ring-ink"
                    }`}
                  />
                  {/* The ticket stub: slides out to the left, never over a trailer (it is only drawn while you point at the frame). */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-full mr-2 -translate-y-1/2 translate-x-2 rounded-md bg-gold-soft px-3 py-1.5 text-xs font-semibold tracking-[0.12em] whitespace-nowrap text-[#2a1230] uppercase opacity-0 shadow-[0_10px_20px_-8px_rgb(0_0_0/0.7)] transition-[opacity,transform] duration-200 ease-(--ease-out-soft) group-hover/frame:translate-x-0 group-hover/frame:opacity-100 group-focus-visible/frame:translate-x-0 group-focus-visible/frame:opacity-100 motion-reduce:transition-none [mask-image:radial-gradient(circle_5px_at_100%_50%,transparent_98%,black)]"
                  >
                    {item.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
      {/* Narrower screens: a thin line along the top edge, progress only. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 xl:hidden">
        <motion.div className="h-full origin-left bg-gold" style={{ scaleX: scrollYProgress }} />
      </div>
    </>
  );
}
