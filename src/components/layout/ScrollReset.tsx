"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Makes "go to this page" always land on a fresh-looking page.
 *
 * The bug: the home page is one very tall story (the street, the doorway,
 * the lobby are driven by how far you have scrolled). Clicking Home while
 * already on "/" asked Next to "navigate" to the page you are on, and Next
 * does nothing then, so you stayed wherever you were: a half-split headline,
 * or the screen full of door light. It looked broken next to a fresh load.
 *
 * The fix has two parts:
 *  1. A click on any link that points at the page we are already on (Home
 *     on "/", Trailers on "/trailers", and so on) jumps straight to the top.
 *     One listener covers the logo, the nav, the phone menu and the 404 link.
 *     The jump is instant, on purpose: a smooth scroll would play the whole
 *     evening backwards in front of you. Every scene reads the scroll
 *     position, so the jump also resets every scene. The listener runs in
 *     the bubble phase, after the menus' own click handlers, because a menu
 *     closes itself only if nobody has called preventDefault before it.
 *  2. Arriving on a new page starts at the top, even when Next's own
 *     scroll reset skips it (it does for some pages whose first element is
 *     sticky). Back and Forward keep the browser's remembered spot, except
 *     on the home page, which always starts from the top. A link with a
 *     #hash is left alone.
 */
export function ScrollReset() {
  const pathname = usePathname();
  const previous = useRef<string | null>(null);
  const viaHistory = useRef(false);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement) || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      const here = window.location;
      const url = new URL(anchor.href, here.href);
      if (url.origin !== here.origin || url.hash || url.pathname !== here.pathname) return;
      // The same page again. "/" counts even if a test or a share link added a ?query; other pages
      // must match their query too (/search?q=a to /search is a real change, so Next handles it).
      if (url.search !== here.search && here.pathname !== "/") return;
      // Next has already stopped the browser's own navigation for its links; a plain <a> would still reload.
      if (!event.defaultPrevented) event.preventDefault();
      jumpToTop();
      // A clicked link keeps focus, which would show a ring on the next Tab from the middle of nowhere.
      anchor.blur();
    };
    const onPop = () => {
      viaHistory.current = true;
    };
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  useEffect(() => {
    const before = previous.current;
    previous.current = pathname;
    const fromHistory = viaHistory.current;
    viaHistory.current = false;
    if (before === null || before === pathname) return;
    if (fromHistory && pathname !== "/") return;
    if (window.location.hash) return;
    // Next restores or resets the scroll a moment after the page renders, so wait for that, then check.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (window.scrollY > 0) jumpToTop();
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}

function jumpToTop() {
  // "instant" ignores any smooth-scroll setting on the page.
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}
