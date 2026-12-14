import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDuration, formatMoney } from "@/lib/format";
import type { Service } from "@/types";

/**
 * Catalog card. The whole card is one link (stretched hit area) so the pointer
 * target is never just the title, and the price and duration stay in mono with
 * tabular figures.
 */
export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="group relative flex w-full flex-col rounded-lg border border-border bg-surface transition-colors hover:border-border-strong focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background">
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-md font-semibold text-foreground">
            <Link
              href={`/services/${service.id}`}
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            >
              {service.name}
            </Link>
          </h3>
          <Badge variant="outline" className="max-w-[45%] truncate">
            {service.requiredSkill}
          </Badge>
        </div>

        <p className="line-clamp-3 text-sm text-muted-foreground">
          {service.description ??
            "No description provided for this service yet."}
        </p>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border px-5 py-3">
        <span className="font-mono text-sm tabular-nums text-foreground">
          {formatMoney(service.basePriceAmount)}
        </span>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {formatDuration(service.estimatedDurationMinutes)}
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-foreground">
          View details
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </span>
      </div>
    </article>
  );
}

export function ServiceCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col rounded-lg border border-border bg-surface p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-3 w-full" />
      <Skeleton className="mt-2 h-3 w-2/3" />
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-3">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  );
}
