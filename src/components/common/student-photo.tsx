"use client";

import { useState } from "react";
import { UserRound } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Props = {
  url: string | null;
  name: string;
  /** Secondary line shown under the name in the enlarged view (e.g. roll number). */
  caption?: string | null;
  className?: string;
};

/**
 * Small round student thumbnail shown before the name in lists.
 * Clicking it opens the photo enlarged in a dialog. With no photo, a
 * neutral placeholder is shown and nothing opens.
 */
export function StudentPhoto({ url, name, caption, className }: Props) {
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false);
  const hasPhoto = Boolean(url && url.trim()) && !broken;

  if (!hasPhoto) {
    return (
      <span
        className={cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-full border bg-muted text-muted-foreground",
          className,
        )}
        title="No photo"
      >
        <UserRound className="size-4" />
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`View photo of ${name}`}
        className={cn(
          "size-9 shrink-0 overflow-hidden rounded-full border ring-offset-background transition hover:ring-2 hover:ring-purple-500 hover:ring-offset-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500",
          className,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url!}
          alt={name}
          loading="lazy"
          className="size-full object-cover"
          onError={() => setBroken(true)}
        />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md p-4 sm:max-w-lg">
          <DialogTitle className="pr-8">{name}</DialogTitle>
          {caption ? (
            <DialogDescription className="font-mono text-xs">{caption}</DialogDescription>
          ) : (
            <DialogDescription className="sr-only">Student photo</DialogDescription>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url!}
            alt={name}
            className="mx-auto max-h-[75vh] w-auto rounded-md object-contain"
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
