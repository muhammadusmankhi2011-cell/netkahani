"use client";

import { PlayIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Trailer } from "@/types/tmdb";

type TrailerModalProps = {
  title: string;
  trailer: Trailer | null;
  buttonClassName?: string;
  unavailableClassName?: string;
};

/** Radix supplies Escape handling, focus trapping, and focus return to the trigger. */
export function TrailerModal({ title, trailer, buttonClassName, unavailableClassName }: TrailerModalProps) {
  if (!trailer) {
    return <p className={unavailableClassName ?? "text-sm text-ink-muted"}>Trailer not available</p>;
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className={buttonClassName} aria-label={`Play trailer for ${title}`}>
          <PlayIcon className="fill-current" aria-hidden="true" />
          Play trailer
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="overscroll-contain gap-4 sm:max-w-[min(56rem,calc(100%-2rem))] border border-gold/70 bg-surface p-3 shadow-[0_0_0_5px_rgb(230_180_80/0.12),0_24px_80px_rgb(0_0_0/0.7)] sm:p-5">
        <DialogHeader className="pr-12">
          <DialogTitle className="font-display text-2xl text-ink">{title}</DialogTitle>
          <DialogDescription className="text-ink-muted">Official trailer from YouTube</DialogDescription>
        </DialogHeader>
        {/* This comes before the iframe in tab order, so the dialog—not the
            embedded player—holds initial focus and Escape always closes it. */}
        <DialogClose asChild>
          <Button variant="ghost" size="icon" className="absolute top-3 right-3" aria-label="Close trailer">
            <XIcon aria-hidden="true" />
          </Button>
        </DialogClose>
        <div className="relative aspect-video overflow-hidden rounded-lg border border-ink/15 bg-midnight">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailer.key)}?rel=0&modestbranding=1`}
            title={`${title} trailer`}
            className="absolute inset-0 size-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
