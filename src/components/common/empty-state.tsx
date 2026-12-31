import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Shared empty state: says what is missing, why it will appear, and offers the
 * next useful action when one exists. Use `compact` inside dense panels.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  compact = false,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-dashed border-border-strong bg-surface text-center",
        compact ? "px-4 py-6" : "px-5 py-10",
        className,
      )}
    >
      {Icon ? (
        <span
          aria-hidden="true"
          className="mx-auto flex size-11 items-center justify-center rounded-full border border-border bg-surface-muted"
        >
          <Icon className="size-5 text-muted-foreground" />
        </span>
      ) : null}

      <p
        className={cn(
          "text-sm font-semibold text-foreground",
          Icon ? "mt-3" : undefined,
        )}
      >
        {title}
      </p>

      {description ? (
        <p className="mx-auto mt-1 max-w-[56ch] text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      ) : null}

      {action ? (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {action}
        </div>
      ) : null}
    </div>
  );
}
