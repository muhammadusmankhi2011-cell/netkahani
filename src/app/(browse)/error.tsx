"use client"; // Error boundaries must be Client Components.

import { useEffect } from "react";
import { RotateCwIcon } from "lucide-react";
import { HeaderFrame } from "@/components/browse/HeaderFrame";
import { MoodFallback } from "@/components/browse/scene/MoodFallback";
import { Button } from "@/components/ui/button";

/**
 * Shown when a browse page fails to render (for example, TMDB is down).
 * `retry` re-fetches and re-renders the segment (Next.js 16.2+ API; see
 * node_modules/next/dist/docs/.../file-conventions/error.md).
 */
export default function BrowseError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <HeaderFrame
      mood="neon"
      art={<MoodFallback mood="neon" />}
      title="These stories didn’t load"
      description="The film catalogue didn’t answer. Check your connection, then try again."
    >
      <Button onClick={() => retry()}>
        <RotateCwIcon aria-hidden="true" />
        Try again
      </Button>
    </HeaderFrame>
  );
}
