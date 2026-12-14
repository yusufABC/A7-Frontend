import Link from "next/link";

/** Quiet public footer: identity, one line of scope, and the two main links. */
export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-4 py-8 sm:flex-row sm:items-start sm:justify-between sm:px-6 lg:px-8">
        <div className="flex max-w-[44ch] flex-col gap-2">
          <Link
            href="/"
            className="flex w-fit items-center gap-2.5 rounded-sm text-foreground"
          >
            <span
              aria-hidden="true"
              className="h-4 w-[3px] rounded-full bg-primary"
            />
            <span className="font-mono text-sm font-semibold">FSMS</span>
          </Link>
          <p className="text-sm text-muted-foreground">
            Field service management from request to invoice: catalog, dispatch,
            estimates, and payment in one record.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link
            href="/"
            className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Home
          </Link>
          <Link
            href="/services"
            className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
          >
            Services
          </Link>
        </nav>
      </div>

      <div className="border-t border-border">
        <p className="mx-auto w-full max-w-[1120px] px-4 py-4 font-mono text-xs text-muted-foreground sm:px-6 lg:px-8">
          {new Date().getFullYear()} FSMS. Field service management.
        </p>
      </div>
    </footer>
  );
}
