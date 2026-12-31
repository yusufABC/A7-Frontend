"use client";

import { cn } from "cn";
import { CircleAlert, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Load failure for any data surface: says what failed, shows the server
 * message, and offers the one recovery action that exists — retry.
 */
export function ErrorState({
  title,
  message,
  onRetry,
  isRetrying = false,
  retryLabel = "Retry",
  className,
}: {
  title: string;
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
  retryLabel?: string;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-lg border border-border bg-surface p-5",
        className,
      )}
    >
      <p className="flex items-start gap-2 text-sm font-semibold text-signal-danger">
        <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {title}
      </p>
      <p className="mt-2 max-w-[60ch] text-sm text-muted-foreground">
        {message}
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-4 min-h-11 sm:min-h-9"
        onClick={onRetry}
        disabled={isRetrying}
      >
        <RefreshCw
          aria-hidden="true"
          className={isRetrying ? "animate-spin" : undefined}
        />
        {isRetrying ? "Retrying" : retryLabel}
      </Button>
    </div>
  );
}
