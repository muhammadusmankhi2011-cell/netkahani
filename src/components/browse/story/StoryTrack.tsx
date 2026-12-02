"use client";

import { createContext, use, useCallback, useEffect, useRef, type ReactNode } from "react";
import { useInView, useMotionValue, useScroll, type MotionValue } from "motion/react";
import { MOTION_OK, useMediaQuery } from "@/components/hooks/useMediaQuery";

/**
 * The tall track that holds the whole opening of the home page: the street,
 * the doorway and the lobby. From 1024px wide (with motion allowed) it is
 * several screens tall and its stage sticks to the screen, so scrolling is
 * the clock for everything inside (see timeline.ts). Everywhere else the
 * track is one normal block and every piece shows its resting picture.
 *
 * CSS decides the layout (.nk-story-track in globals.css, so there is no
 * flash before scripts run); `mode` only switches the scroll-driven
 * transforms on, and follows live changes to the window size or the OS
 * motion setting. Keep the query in step with the CSS.
 */
type StoryState = {
  progress: MotionValue<number>;
  /** How far (px) the camera must rise to put the door at the middle of the screen. See CameraPlane. */
  rise: MotionValue<number>;
  pinned: boolean;
  /** Smooth-scroll the page so the track's clock reads `progress`. */
  scrollToProgress: (progress: number) => void;
  /** True while the track is on screen (loops and effects pause otherwise). */
  trackRef: React.RefObject<HTMLElement | null>;
};

const StoryContext = createContext<StoryState | null>(null);
const PINNED_QUERY = `(min-width: 1024px) and ${MOTION_OK}`;

export function useStory(): StoryState {
  const state = use(StoryContext);
  if (!state) throw new Error("Story pieces must sit inside <StoryTrack>.");
  return state;
}

export function StoryTrack({ labelledBy, className, children }: { labelledBy: string; className: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const pinned = useMediaQuery(PINNED_QUERY);
  // Petals and other loops stop while the street is off screen (the pause rule in globals.css reads data-paused).
  const onScreen = useInView(ref);
  // 0 when the track's top meets the top of the screen, 1 when its end meets the screen's end.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // The scene is cropped like background-size: cover and rests on the bottom
  // edge, so where the door sits on screen depends on the window's shape:
  // it is 23.2% of the scene's height up from the scene's foot. The camera
  // rises by the gap between that and the screen's middle. Worked out here
  // in plain pixels when the window changes, so no frame does this sum.
  const rise = useMotionValue(0);
  useEffect(() => {
    const measure = () => {
      const w = document.documentElement.clientWidth;
      const h = window.innerHeight;
      rise.set(0.5 * h - 0.232 * Math.max(h, (w * 9) / 16));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [rise]);

  const scrollToProgress = useCallback((progress: number) => {
    const track = ref.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const distance = track.offsetHeight - window.innerHeight;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: top + progress * distance, behavior: reduce ? "auto" : "smooth" });
  }, []);

  return (
    <StoryContext value={{ progress: scrollYProgress, rise, pinned, scrollToProgress, trackRef: ref }}>
      <section ref={ref} aria-labelledby={labelledBy} data-paused={!onScreen} data-rail="street" className="nk-story-track relative">
        <div className={`nk-story-stage ${className}`}>{children}</div>
        {/* Marks where the lobby begins on the clock, for the side rail (ChapterRail): from the moment the
            cards start to the end of the track. Only exists where the track is tall. */}
        {pinned && <div aria-hidden="true" data-rail="lobby" data-rail-line className="pointer-events-none absolute inset-x-0 bottom-0" style={{ top: "calc(0.52 * (100% - 100svh) + 45svh)" }} />}
      </section>
    </StoryContext>
  );
}
