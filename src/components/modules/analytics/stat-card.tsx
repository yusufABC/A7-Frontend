import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

type StatTone = "default" | "warning" | "danger" | "success";

const TONE_VALUE: Record<StatTone, string> = {
  default: "text-foreground",
  warning: "text-signal-warning",
  danger: "text-signal-danger",
  success: "text-signal-success",
};

const SKELETON_CELLS = ["a", "b", "c", "d"] as const;

export interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  tone?: StatTone;
}

/** One dashboard counter: label, tabular value, optional icon and hint. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: StatCardProps) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        {Icon ? (
          <Icon
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground"
          />
        ) : null}
      </div>
      <p
        className={cn(
          "mt-3 font-mono text-2xl leading-none tabular-nums",
          TONE_VALUE[tone],
        )}
      >
        {typeof value === "number" ? value.toLocaleString("en-BD") : value}
      </p>
      {hint ? (
        <p className="mt-2 text-xs leading-5 text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export function StatCardGrid({
  columns = 4,
  children,
}: {
  columns?: 3 | 4;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "grid gap-3 sm:grid-cols-2",
        columns === 3 ? "lg:grid-cols-3" : "xl:grid-cols-4",
      )}
    >
      {children}
    </div>
  );
}

export function StatCardSkeleton({
  count = 4,
  columns = 4,
}: {
  count?: number;
  columns?: 3 | 4;
}) {
  return (
    <output
      aria-label="Loading summary statistics"
      className={cn(
        "grid gap-3 sm:grid-cols-2",
        columns === 3 ? "lg:grid-cols-3" : "xl:grid-cols-4",
      )}
    >
      {SKELETON_CELLS.slice(0, count).map((cell) => (
        <Skeleton key={cell} className="h-28 w-full rounded-lg" />
      ))}
    </output>
  );
}
