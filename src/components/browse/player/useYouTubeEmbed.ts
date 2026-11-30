"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const YT_ORIGIN = "https://www.youtube-nocookie.com";
// How long to wait for "playing" before assuming the browser blocked autoplay with sound.
const AUTOPLAY_GRACE_MS = 2500;

type YtMessage = { event?: string; info?: unknown };

/**
 * Talks to the embedded YouTube player through its postMessage API
 * (enabled by `enablejsapi=1` in the embed URL). It learns when the video
 * is playing, and if the browser refused autoplay with sound, it restarts
 * the trailer muted and reports `mutedFallback` so the player can show an
 * "unmute" hint. Messages are only accepted from the YouTube origin.
 *
 * Takes the iframe element itself (kept in state by the caller), not a ref:
 * the player renders into a portal, so the frame appears a moment after the
 * first effect runs, and the hook must start listening when it does.
 */
export function useYouTubeEmbed(frame: HTMLIFrameElement | null, videoKey: string | null) {
  // State is tagged with the video it belongs to, so a new trailer starts
  // fresh without resetting state inside an effect.
  const [state, setState] = useState({ key: null as string | null, playing: false, mutedFallback: false });
  const playing = state.key === videoKey && state.playing;
  const mutedFallback = state.key === videoKey && state.mutedFallback;
  const playingRef = useRef(false);

  const command = useCallback(
    (func: string, args: unknown[] = []) => {
      frame?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args, id: 1, channel: "widget" }), YT_ORIGIN);
    },
    [frame],
  );

  useEffect(() => {
    if (!videoKey || !frame) return;
    playingRef.current = false;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== YT_ORIGIN || event.source !== frame.contentWindow || typeof event.data !== "string") return;
      let data: YtMessage;
      try {
        data = JSON.parse(event.data) as YtMessage;
      } catch {
        return;
      }
      // State 1 = playing, 2 = paused, 0 = ended (YouTube's numbering).
      const state =
        data.event === "onStateChange" ? data.info
        : data.event === "infoDelivery" && typeof data.info === "object" && data.info !== null ? (data.info as { playerState?: number }).playerState
        : undefined;
      if (typeof state === "number") {
        playingRef.current = state === 1;
        setState((current) => ({ key: videoKey, playing: state === 1, mutedFallback: current.key === videoKey && current.mutedFallback }));
      }
    };
    window.addEventListener("message", onMessage);

    // Once the embed loads, ask it to send events, then check that it started.
    // The grace period starts when the embed has loaded, so a slow network
    // isn't mistaken for blocked autoplay.
    let timer = 0;
    const onLoad = () => {
      frame.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), YT_ORIGIN);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (playingRef.current) return;
        command("mute");
        command("playVideo");
        setState((current) => ({ key: videoKey, playing: current.key === videoKey && current.playing, mutedFallback: true }));
      }, AUTOPLAY_GRACE_MS);
    };
    frame.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("message", onMessage);
      frame.removeEventListener("load", onLoad);
      window.clearTimeout(timer);
    };
  }, [videoKey, frame, command]);

  const unmute = useCallback(() => {
    command("unMute");
    command("setVolume", [100]);
    command("playVideo");
    setState((current) => ({ ...current, mutedFallback: false }));
  }, [command]);

  return { playing, mutedFallback, unmute };
}
