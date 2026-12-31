"use client";

import { CircleAlert, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import "./globals.css";

/**
 * Last-resort boundary for failures in the root layout. It replaces the whole
 * document, so it brings its own html/body and keeps the same tokens.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased">
        <title>Something went wrong | FSMS</title>
        <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
          <div className="w-full max-w-md">
            <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <CircleAlert
                aria-hidden="true"
                className="size-4 shrink-0 text-signal-danger"
              />
              Error
            </p>

            <h1 className="mt-4 text-xl font-semibold text-foreground">
              Something went wrong
            </h1>
            <p className="mt-2 max-w-[56ch] text-sm leading-6 text-muted-foreground">
              The app could not start this screen. Try reloading; if the problem
              continues, come back in a moment.
            </p>
            {error.digest ? (
              <p className="mt-3 font-mono text-xs text-muted-foreground">
                Reference: {error.digest}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-2">
              <Button type="button" onClick={() => reset()}>
                <RefreshCw aria-hidden="true" />
                Try again
              </Button>
              <a
                href="/"
                className="inline-flex h-10 items-center justify-center rounded-md border border-border-strong bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background max-sm:h-11"
              >
                Back to home
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
