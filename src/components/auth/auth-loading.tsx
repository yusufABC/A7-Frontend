/**
 * Session-check placeholder. It is deliberately quiet: the mark and one line
 * of text, with the same amber rule used in the sidebar and sign-in frame.
 */
export function AuthLoading({
  label = "Checking your session",
}: {
  label?: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-background px-4">
      <span aria-hidden="true" className="flex items-center gap-2.5">
        <span className="h-5 w-[3px] rounded-full bg-primary" />
        <span className="font-mono text-sm font-semibold text-foreground">
          FSMS
        </span>
      </span>

      <output aria-live="polite" className="text-sm text-muted-foreground">
        {label}
      </output>

      <span aria-hidden="true" className="flex w-36 gap-1">
        <span className="h-1 flex-1 animate-pulse rounded-full bg-border" />
        <span className="h-1 flex-1 animate-pulse rounded-full bg-border [animation-delay:120ms]" />
        <span className="h-1 flex-1 animate-pulse rounded-full bg-border [animation-delay:240ms]" />
      </span>
    </div>
  );
}
