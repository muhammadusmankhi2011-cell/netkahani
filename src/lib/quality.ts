/**
 * The quality ladder. The page has four tiers, written on <html data-quality="..."> before the first
 * paint (QUALITY_SCRIPT, inline in <head>) so CSS and components agree from the start.
 *   ultra  like high, and also uses the 3600 frames on 16:10 screens (they could not keep up there on
 *          an Intel MacBook, so only by asking: ?quality=ultra). See lib/story/frameSize.ts.
 *   high   (the default) everything: petals, side pieces, street notes, the giant line behind the cinema.
 *   medium the zoom keeps its tour (Tonight, the count, the poster, the genre signs) but loses the
 *          decorations that are extra layers: the foreground leaves, petals, side pieces, street notes,
 *          the line behind the cinema.
 *   low    also no hanging lanterns and mist (two more full-screen planes), no ambient loops (glows,
 *          the scroll cue), no grain overlays.
 * A computer starts at "high". It starts low only when it asks for less motion, has few cores,
 * has Save-Data on, or is a phone. QualitySampler steps it down one tier at a time, and only after
 * scrolling has been slow for a while (SAMPLING below). The rating is remembered on this device for
 * three days, together with the version of the site that made it: a new version forgets it, because
 * the new code may be faster. `?quality=low|medium|high|ultra` forces a tier and switches the sampler off.
 *
 * No tier shrinks or blurs the main picture: the frame size comes from the screen (lib/story/frameSize.ts).
 *
 * What the lower tiers save on the story canvas: see TIERS in components/browse/story/StoryCanvas.tsx.
 */
export const TIER_ORDER = ["low", "medium", "high", "ultra"] as const;
export type Quality = (typeof TIER_ORDER)[number];
/** The highest tier that holds its frame rate on the owner's Mac. */
export const DEFAULT_TIER: Quality = "high";
/** High and ultra draw every decoration. */
export const isFullQuality = (tier: Quality) => tier === "high" || tier === "ultra";

export const QUALITY_KEY = "nk-quality";
export const QUALITY_MEMORY_MS = 3 * 24 * 60 * 60 * 1000;
/** Which build of the site this is (next.config.ts sets it from the git commit). */
export const QUALITY_VERSION = process.env.NEXT_PUBLIC_QUALITY_VERSION ?? "dev";

export type Rating = { tier: Quality; until: number; v: string; why: string };

export const QUALITY_SCRIPT = `(function(){try{
var d=document.documentElement,q=new URLSearchParams(location.search).get("quality"),all=${JSON.stringify(TIER_ORDER)},top="${DEFAULT_TIER}";
if(all.indexOf(q)>=0){d.dataset.quality=q;d.dataset.qualityForced="1";return;}
var c=navigator.connection,t=matchMedia("(prefers-reduced-motion: reduce)").matches||innerWidth<768||(navigator.hardwareConcurrency||8)<=4||(c&&c.saveData)?all[0]:top;
try{var m=JSON.parse(localStorage.getItem("${QUALITY_KEY}"));if(m&&m.v===${JSON.stringify(QUALITY_VERSION)}&&m.until>Date.now()&&all.indexOf(m.tier)>=0&&all.indexOf(m.tier)<all.indexOf(t)){t=m.tier;d.dataset.qualityWhy="remembered: "+m.why;}}catch(e){}
d.dataset.quality=t;
}catch(e){document.documentElement.dataset.quality="${DEFAULT_TIER}";}})();`;

/**
 * When is scrolling slow enough to drop a tier? One hitch must never do it, and neither must a steady
 * 50 frames a second (one frame in five late), which looks smooth.
 */
export const SAMPLING = {
  /** A frame that took longer than this was late (a 60 Hz screen wants one every 16.7 ms). */
  slowFrameMs: 25,
  /** A window is bad when at least this share of its frames were late... */
  slowShare: 0.35,
  /** ...a window being this much time spent scrolling... */
  windowMs: 3000,
  /** ...and this many bad windows must come in a row. */
  badWindows: 2,
  /** Nothing is judged this soon after the page (or a new tier) starts. */
  settleMs: 4000,
  /** A gap this long is a pause (another tab, a sleeping laptop), not a frame. */
  pauseMs: 1000,
};

/** Feed it the time each frame took while scrolling; it answers when the tier should drop. */
export function createJudge() {
  let time = 0;
  let frames = 0;
  let slow = 0;
  let bad = 0;
  const clear = () => (time = frames = slow = 0);
  return {
    /** Throw the current window away (something unfair was going on, such as loading). */
    discard: clear,
    /** Returns the share of late frames when it is time to drop, otherwise null. */
    add(gapMs: number): number | null {
      if (gapMs >= SAMPLING.pauseMs) return null;
      time += gapMs;
      frames++;
      if (gapMs > SAMPLING.slowFrameMs) slow++;
      if (time < SAMPLING.windowMs) return null;
      const share = slow / frames;
      clear();
      bad = share >= SAMPLING.slowShare ? bad + 1 : 0;
      if (bad < SAMPLING.badWindows) return null;
      bad = 0;
      return share;
    },
  };
}

function read(): Quality {
  const q = document.documentElement.dataset.quality as Quality;
  return TIER_ORDER.includes(q) ? q : DEFAULT_TIER;
}

export function subscribeQuality(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-quality"] });
  return () => observer.disconnect();
}
export const getQuality = read;
/** On the server, and before hydration, assume the default: the inline script has already set the real value on <html>. */
export const getServerQuality = (): Quality => DEFAULT_TIER;
