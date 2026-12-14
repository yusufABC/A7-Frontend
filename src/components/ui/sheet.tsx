"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "cn";
import { X } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Side panel for compact screens. Base UI owns the focus trap, Escape key and
 * scroll lock; the panel only carries the visual layer.
 */
function Sheet({
  open,
  onOpenChange,
  title,
  description,
  side = "right",
  className,
  closeClassName,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  side?: "left" | "right";
  className?: string;
  closeClassName?: string;
  children: ReactNode;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop
          data-slot="sheet-backdrop"
          className="fixed inset-0 z-50 bg-graphite/60 transition-opacity duration-200 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0"
        />
        <DialogPrimitive.Popup
          data-slot="sheet-popup"
          className={cn(
            "fixed top-0 z-50 flex h-dvh w-[min(18rem,88vw)] flex-col bg-surface shadow-md outline-none transition-transform duration-200 ease-out",
            side === "left"
              ? "left-0 data-ending-style:-translate-x-full data-starting-style:-translate-x-full"
              : "right-0 data-ending-style:translate-x-full data-starting-style:translate-x-full",
            className,
          )}
        >
          <DialogPrimitive.Title className="sr-only">
            {title}
          </DialogPrimitive.Title>
          {description ? (
            <DialogPrimitive.Description className="sr-only">
              {description}
            </DialogPrimitive.Description>
          ) : null}

          <DialogPrimitive.Close
            aria-label="Close panel"
            className={cn(
              "absolute top-3 right-3 z-10 flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground",
              closeClassName,
            )}
          >
            <X aria-hidden="true" className="size-5" />
          </DialogPrimitive.Close>

          {children}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export { Sheet };
