/**
 * The quality ladder. The page has three tiers, "high", "medium" and "low", written on
 * <html data-quality="..."> before the first paint (QUALITY_SCRIPT, inline in
 * <head>) so CSS and components agree from the start.
 *   high   everything: petals, side pieces, street notes, the giant line behind the cinema.
 *   medium the zoom keeps its tour (Tonight, the count, the poster, the genre signs) but loses the
 *          decorations that are extra layers: the foreground leaves, petals, side pieces, street notes,
 *          the line behind the cinema.
 *   low    also no hanging lanterns and mist (two more full-screen planes), no ambient loops (glows,
 *          the scroll cue), no grain overlays.
 * A device starts low when it asks for less motion, has few cores, has Save-Data on, or is a phone;
 * otherwise it starts high and QualitySampler steps it down (high, then medium, then low) when scrolling
 * is slow. The lower tier is remembered on this device for three days (localStorage), then given a fresh
 * chance, so one busy afternoon does not mark a computer as slow for ever. `?quality=low|medium|high`
 * forces a tier (for testing) and switches the sampler off.
 *
 * What the lower tiers save on the story canvas: see TIERS in components/browse/story/StoryCanvas.tsx.
 */
export const QUALITY_KEY = "nk-quality";
export const QUALITY_MEMORY_MS = 3 * 24 * 60 * 60 * 1000;
export const QUALITY_SCRIPT = `(function(){try{
var d=document.documentElement,q=new URLSearchParams(location.search).get("quality");
if(q==="low"||q==="medium"||q==="high"){d.dataset.quality=q;d.dataset.qualityForced="1";return;}
var c=navigator.connection,t=matchMedia("(prefers-reduced-motion: reduce)").matches||innerWidth<768||(navigator.hardwareConcurrency||8)<=4||(c&&c.saveData)?"low":"high";
try{var m=JSON.parse(localStorage.getItem("nk-quality"));if(m&&m.until>Date.now()&&(m.tier==="low"||(m.tier==="medium"&&t==="high")))t=m.tier;}catch(e){}
d.dataset.quality=t;
}catch(e){document.documentElement.dataset.quality="high";}})();`;

export type Quality = "low" | "medium" | "high";

function read(): Quality {
  const q = document.documentElement.dataset.quality;
  return q === "low" || q === "medium" ? q : "high";
}

export function subscribeQuality(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-quality"] });
  return () => observer.disconnect();
}
export const getQuality = read;
/** On the server, and before hydration, assume high: the inline script has already set the real value on <html>. */
export const getServerQuality = (): Quality => "high";
