"use client"; // Error boundaries must be Client Components.

import { useEffect } from "react";
import { RotateCwIcon } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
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
    <section
      aria-labelledby="error-title"
      className="gutter flex min-h-[70svh] flex-col items-start justify-center gap-5 pt-24 pb-16 md:items-center md:text-center"
    >
      <BrandMark className="h-14 w-auto opacity-80" />
      <h1 id="error-title" className="font-display text-3xl font-semibold text-balance md:text-4xl">
        These stories didn’t load
      </h1>
      <p className="max-w-md leading-relaxed text-ink-muted">
        The film catalogue didn’t respond. Check your connection, then try again.
      </p>
      <Button onClick={() => retry()}>
        <RotateCwIcon aria-hidden="true" />
        Try again
      </Button>
    </section>
  );
}
