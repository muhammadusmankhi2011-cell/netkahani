"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent } from "motion/react";
import { useQuality } from "@/components/hooks/useQuality";
import { framePair, framePlace } from "@/lib/story/camera";
import { decodedBudget, decodedBytes, frameSize, neededWidth, SHAPES, type Shape } from "@/lib/story/frameSize";
import { FrameStore } from "@/lib/story/frameStore";
import { drawBehindWord, loadBehindWord, type BehindWordAssets } from "./BehindWord";
import { BUILT_3600, FRAMES, frameUrl } from "./frameManifest";
import { useStory } from "./StoryTrack";
import { PHASE } from "./timeline";

/**
 * The street, played back from pre-rendered frames on one canvas (see
 * scripts/frames.mjs). It draws only when the scroll position changed or a
 * wanted picture has just arrived, at most 60 times a second even on faster
 * screens, and not at all once the doorway's light has covered the street.
 * Decoration: aria-hidden. Everything you can read or click sits on top of it.
 */
const TIERS = {
  // every: use each n-th frame. fade: blend into the next one. word: the giant line behind the cinema.
  // No tier draws a smaller or softer picture; the lower ones draw less often or fewer things.
  ultra: { every: 1, fade: true, word: true },
  high: { every: 1, fade: true, word: true },
  medium: { every: 1, fade: true, word: false },
  low: { every: 2, fade: false, word: false },
} as const;

const GONE = PHASE.streetOut[1] + 0.07;

export function StoryCanvas() {
  const { progress } = useStory();
  const quality = useQuality();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const redraw = useRef<() => void>(() => {});

  // Which files suit this window. State, because a very different window size needs different files.
  const [files, setFiles] = useState<{ shape: Shape; size: number } | null>(null);

  useEffect(() => {
    // ?frames=1920 forces a width, to compare sharpness and speed by eye.
    const forced = Number(new URLSearchParams(window.location.search).get("frames"));
    const pick = () => {
      const next = frameSize(window.innerWidth, window.innerHeight, window.devicePixelRatio, BUILT_3600, quality === "ultra");
      if (forced === 1920) Object.assign(next, { shape: "tall", size: 1920 } as const);
      // The same object while nothing changes, so resizing a little does not reload the pictures.
      setFiles((was) => (was && was.shape === next.shape && was.size === next.size ? was : next));
    };
    pick();
    window.addEventListener("resize", pick);
    return () => window.removeEventListener("resize", pick);
  }, [quality]);

  useEffect(() => {
    if (!files) return;
    const { shape, size: fileWidth } = files;
    const layout = SHAPES[shape];
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;
    const tier = TIERS[quality];
    const indices = FRAMES.positions.map((_, i) => i).filter((i) => i % tier.every === 0 || i === FRAMES.positions.length - 1);
    const positions = indices.map((i) => FRAMES.positions[i]);
    const store = new FrameStore({ urls: indices.map((i) => frameUrl(shape, fileWidth, i)), budget: decodedBudget(fileWidth, shape), onReady: () => schedule() });
    let word: BehindWordAssets | undefined;
    let gone = false;
    if (tier.word) {
      loadBehindWord(layout.width).then((assets) => {
        word = assets;
        if (!gone) schedule();
      }, () => {});
    }

    // The canvas never needs more pixels than the pictures have; the graphics chip stretches it for free.
    // Smoothing is left at its default: "high" looked the same here and cost most of the frame rate
    // on an Intel MacBook (measured; PLAN.md 2026-12-03).
    // Measured only when the window changes. The new size is applied just before the next picture is
    // drawn, because resizing a canvas empties it and an empty canvas must never be seen.
    let cssWidth = 0;
    let cssHeight = 0;
    let width = 0;
    let height = 0;
    const size = () => {
      // A hidden canvas reports no size; its parent's box is the same and stays measurable.
      cssWidth = canvas.clientWidth || cssWidth;
      cssHeight = canvas.clientHeight || cssHeight;
      if (!cssWidth || !cssHeight) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2, fileWidth / neededWidth(cssWidth, cssHeight, 1, shape));
      width = Math.round(cssWidth * ratio);
      height = Math.round(cssHeight * ratio);
      schedule();
    };

    let raf = 0;
    let drawnAt = 0;
    const draw = (now: number) => {
      raf = 0;
      const p = progress.get();
      const hidden = p > GONE;
      canvas.style.display = hidden ? "none" : "block";
      if (hidden) return store.trim();
      if (!cssWidth) return size();
      // A 120 Hz screen asks twice as often; the street does not need it.
      if (now - drawnAt < 15) return schedule();
      const pair = framePair(positions, p);
      store.moveTo(pair.mix > 0.5 ? pair.b : pair.a);
      const base = store.nearest(pair.a);
      if (base === null) return;
      drawnAt = now;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const toCanvas = canvas.width / cssWidth;
      const put = (index: number, alpha: number) => {
        const picture = store.get(index)!;
        // A picture from further on is shown as it is: shrinking it would leave gaps at the edges.
        const live = alpha === 1 && positions[index] > p ? positions[index] : p;
        const at = framePlace(positions[index], live, layout.width, layout.height, cssWidth, cssHeight);
        ctx.globalAlpha = alpha;
        ctx.drawImage(picture, at.x * toCanvas, at.y * toCanvas, at.width * toCanvas, at.height * toCanvas);
      };
      put(base, 1);
      if (tier.fade && base === pair.a && pair.mix > 0.02 && store.get(pair.b)) put(pair.b, pair.mix);
      ctx.globalAlpha = 1;
      if (word) {
        const here = framePlace(p, p, layout.width, layout.height, cssWidth, cssHeight);
        drawBehindWord(ctx, word, p, layout.width, layout.height, [(here.width / layout.width) * toCanvas, here.x * toCanvas, here.y * toCanvas]);
      }
      const { downloaded, decoded, total } = store.counts;
      canvas.dataset.frames = `${base + 1}/${total}, downloaded ${downloaded}, decoded ${decoded}, canvas ${canvas.width}x${canvas.height}, files ${shape} ${fileWidth}, ${Math.round((decoded * decodedBytes(fileWidth, shape)) / 1e6)} MB`;
      canvas.dataset.drawn = "true";
    };
    function schedule() {
      if (!raf && !gone) raf = requestAnimationFrame(draw);
    }
    redraw.current = schedule;

    const watch = new ResizeObserver(size);
    watch.observe(canvas);
    store.moveTo(framePair(positions, progress.get()).a);
    size();
    return () => {
      gone = true;
      watch.disconnect();
      cancelAnimationFrame(raf);
      store.dispose();
      redraw.current = () => {};
    };
  }, [quality, progress, files]);

  useMotionValueEvent(progress, "change", () => redraw.current());

  // Unseen until it has drawn, so the first picture underneath shows meanwhile.
  return <canvas ref={canvasRef} data-story-canvas aria-hidden="true" className="absolute inset-0 size-full opacity-0 data-drawn:opacity-100" />;
}
