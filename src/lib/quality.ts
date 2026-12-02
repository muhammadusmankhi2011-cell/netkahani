/**
 * The quality ladder. The page has two tiers, "high" and "low", written on
 * <html data-quality="..."> before the first paint (QUALITY_SCRIPT, inline in
 * <head>) so CSS and components agree from the start. Low = fewer layers and
 * no ambient loops (petals, glows, the scroll cue) and no side pieces on the
 * zoom. A device starts low when it asks for less motion, has few cores, has
 * Save-Data on, or is a phone; otherwise it starts high and QualitySampler
 * drops it to low if the first seconds of scrolling are slow. `?quality=low`
 * or `?quality=high` forces a tier (for testing) and switches the sampler off.
 */
export const QUALITY_SCRIPT = `(function(){try{
var d=document.documentElement,q=new URLSearchParams(location.search).get("quality");
if(q==="low"||q==="high"){d.dataset.quality=q;d.dataset.qualityForced="1";return;}
var c=navigator.connection,low=matchMedia("(prefers-reduced-motion: reduce)").matches||innerWidth<768||(navigator.hardwareConcurrency||8)<=4||(c&&c.saveData);
try{if(sessionStorage.getItem("nk-quality")==="low")low=true;}catch(e){}
d.dataset.quality=low?"low":"high";
}catch(e){document.documentElement.dataset.quality="high";}})();`;

export type Quality = "low" | "high";

function read(): Quality {
  return document.documentElement.dataset.quality === "low" ? "low" : "high";
}

export function subscribeQuality(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-quality"] });
  return () => observer.disconnect();
}
export const getQuality = read;
/** On the server, and before hydration, assume high: the inline script has already set the real value on <html>. */
export const getServerQuality = (): Quality => "high";
