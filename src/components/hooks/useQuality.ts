"use client";

import { useSyncExternalStore } from "react";
import { getQuality, getServerQuality, subscribeQuality, type Quality } from "@/lib/quality";

/** The current quality tier (see lib/quality.ts); re-renders when the sampler drops it. */
export function useQuality(): Quality {
  return useSyncExternalStore(subscribeQuality, getQuality, getServerQuality);
}
