"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { ChevronLeftIcon, ChevronRightIcon, ExternalLinkIcon, Volume2Icon, XIcon } from "lucide-react";
import { Dialog } from "radix-ui";
import type { Trailer } from "@/types/tmdb";
import { MyListButton } from "@/components/account/MyListButton";
import { formatRating } from "@/lib/format";
import { itemKey, type PlayItem } from "./types";
import { YT_ORIGIN, useYouTubeEmbed } from "./useYouTubeEmbed";

type Props = {
  queue: PlayItem[];
  index: number;
  found: Record<string, Trailer | null>;
  onLookUp: (item: PlayItem) => void;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  returnFocusTo: RefObject<HTMLElement | null>;
};

const roundButton =
  "nk-plate size-11 [--plate-fill:#242c52] [--plate-fill-hover:#3a4580] [--plate-ink:var(--color-ink)] disabled:cursor-not-allowed disabled:opacity-35";

/**
 * The fullscreen trailer player: 100vw x 100dvh, the official trailer
 * autoplaying (the click that opened it counts as the user gesture), our own
 * Close and "Watch on YouTube" buttons, and next/previous through the queue.
 * Radix Dialog traps focus and closes on Escape; focus then returns to the
 * button that opened it. YouTube's own logo and controls stay (their rules).
 */
export function TrailerPlayer({ queue, index, found, onLookUp, onIndexChange, onClose, returnFocusTo }: Props) {
  const item = queue[index];
  const trailer = item.trailer !== undefined ? item.trailer : found[itemKey(item)];
  // Kept in state (not a ref): the dialog renders into a portal a moment
  // after the first effect, and fullscreen must wait for the element.
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { playing, mutedFallback, unmute } = useYouTubeEmbed(frame, trailer?.key ?? null);
  const [barHidden, setBarHidden] = useState(false);
  const [wakeCount, setWakeCount] = useState(0);
  const barVisible = !playing || !barHidden;

  // Look up the trailer when the page didn't know it (row cards).
  useEffect(() => {
    if (trailer === undefined) onLookUp(item);
  }, [item, trailer, onLookUp]);

  // The title bar fades out 3s after playback starts; moving the pointer or
  // tabbing brings it back.
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setBarHidden(true), 3000);
    return () => window.clearTimeout(timer);
  }, [playing, wakeCount]);
  const wake = () => {
    setBarHidden(false);
    setWakeCount((count) => count + 1);
  };

  // Real browser fullscreen where allowed (not on iPhone Safari, which only
  // fullscreens <video>). Leaving fullscreen with Escape closes the player,
  // so one Escape is always enough. Phones also try to turn to landscape.
  useEffect(() => {
    if (!content) return;
    let entered = false;
    // "Entered" comes from the browser's own event, so it stays right even
    // when React runs this effect twice in development.
    const onChange = () => {
      if (document.fullscreenElement === content) {
        entered = true;
        if (window.matchMedia("(pointer: coarse)").matches) {
          (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.("landscape").catch(() => {});
        }
      } else if (entered && !document.fullscreenElement) {
        onClose();
      }
    };
    document.addEventListener("fullscreenchange", onChange);
    if (!document.fullscreenElement) content.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [content, onClose]);

  const go = (step: number) => {
    const next = index + step;
    if (next >= 0 && next < queue.length) onIndexChange(next);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
  };

  const rating = formatRating(item.voteAverage);
  const meta = [item.year, rating ? `★ ${rating}` : "Not yet rated"].filter(Boolean).join(" · ");

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          ref={setContent}
          onKeyDown={onKeyDown}
          onPointerMove={wake}
          onFocusCapture={wake}
          // Start on our Close button, not the YouTube frame: key presses inside
          // the cross-origin frame never reach this page, so Escape would stop
          // working if focus began there.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            closeRef.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocusTo.current?.focus();
          }}
          className="fixed inset-0 z-[60] h-dvh w-screen bg-midnight outline-none"
        >
          {/* The video fits below a 4rem strip for our title bar, so the bar never
              covers YouTube's own controls. Very short screens (a phone held
              sideways) use the full height instead and let the bar overlap. */}
          <div className="absolute inset-x-0 top-16 bottom-0 grid place-items-center [@media(max-height:500px)]:top-0">
            <div className="relative aspect-video w-[min(100vw,calc((100dvh-4rem)*16/9))] bg-black [@media(max-height:500px)]:w-[min(100vw,calc(100dvh*16/9))]">
              {trailer ? (
                <iframe
                  key={trailer.key}
                  ref={setFrame}
                  src={`${YT_ORIGIN}/embed/${encodeURIComponent(trailer.key)}?autoplay=1&playsinline=1&rel=0&modestbranding=1&controls=1&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
                  title={`${item.title}: ${trailer.name}`}
                  allow="autoplay; fullscreen; encrypted-media; picture-in-picture; accelerometer; gyroscope; clipboard-write; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="absolute inset-0 size-full"
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center p-6 text-center">
                  {trailer === undefined ? (
                    <p className="animate-pulse text-ink-muted">Finding the trailer…</p>
                  ) : (
                    <div>
                      <p className="font-display text-2xl font-semibold text-ink">Trailer not available</p>
                      <p className="mt-2 text-ink-muted">TMDB lists no official trailer for {item.title}.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-midnight/90 to-transparent transition-opacity duration-500 ${barVisible ? "opacity-100" : "opacity-0"}`} />
          {/* Phones: the buttons get their own line and the title runs full
              width under them, so a long title is never cut to "Avenger…". */}
          <div className="absolute inset-x-0 top-0 flex flex-col-reverse gap-2 p-3 sm:flex-row sm:items-start sm:justify-between sm:gap-3 sm:p-5">
            <div className={`min-w-0 transition-opacity duration-500 ease-(--ease-out-soft) ${barVisible ? "opacity-100" : "opacity-0"}`}>
              <Dialog.Title className="line-clamp-2 font-display text-lg font-semibold text-ink sm:truncate sm:text-2xl">{item.title}</Dialog.Title>
              <p className="text-sm text-ink-muted">
                {meta}
                {queue.length > 1 && <span> · {index + 1} of {queue.length}</span>}
              </p>
              <Dialog.Description className="sr-only">Official trailer from YouTube. Escape closes the player; the arrow keys move between trailers.</Dialog.Description>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-2">
              {trailer && (
                <a
                  href={`https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nk-stub inline-flex h-11 items-center gap-2 px-6 text-sm font-semibold [--stub-fill:#1b2142] [--stub-ink:var(--color-ink)] hover:[--stub-fill:#262e57]"
                >
                  <ExternalLinkIcon aria-hidden="true" className="size-4" />
                  <span>Watch on YouTube</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
              <MyListButton id={item.id} mediaType={item.mediaType} title={item.title} onSignInRequired={onClose} />
              <Dialog.Close ref={closeRef} aria-label="Close trailer" className={roundButton}>
                <XIcon aria-hidden="true" className="size-5" />
              </Dialog.Close>
            </div>
          </div>

          {queue.length > 1 && (
            <>
              <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label={index > 0 ? `Previous trailer: ${queue[index - 1].title}` : "Previous trailer"} className={`${roundButton} absolute top-1/2 left-2 -translate-y-1/2 sm:left-4`}>
                <ChevronLeftIcon aria-hidden="true" className="size-6" />
              </button>
              <button type="button" onClick={() => go(1)} disabled={index === queue.length - 1} aria-label={index < queue.length - 1 ? `Next trailer: ${queue[index + 1].title}` : "Next trailer"} className={`${roundButton} absolute top-1/2 right-2 -translate-y-1/2 sm:right-4`}>
                <ChevronRightIcon aria-hidden="true" className="size-6" />
              </button>
            </>
          )}

          {mutedFallback && (
            <button type="button" onClick={unmute} className="nk-stub absolute bottom-6 left-1/2 inline-flex h-11 -translate-x-1/2 items-center gap-2 px-6 text-sm font-semibold [--stub-fill:var(--color-ink)] [--stub-ink:var(--color-midnight)]">
              <Volume2Icon aria-hidden="true" className="size-4" />
              Sound is off. Tap to unmute
            </button>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
