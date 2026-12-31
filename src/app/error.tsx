"use client";

import { CircleAlert, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

/**
 * Route-level error boundary. It never reveals a stack trace: it names the
 * failure, offers retry, and gives a way back to a working page.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <title>Something went wrong | FSMS</title>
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
          This page could not finish loading. Try again; if it keeps failing,
          return home and reopen the page.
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
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
