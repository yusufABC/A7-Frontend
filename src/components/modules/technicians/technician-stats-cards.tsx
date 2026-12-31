import {
  BriefcaseBusiness,
  CircleCheck,
  Star,
  UserRoundCheck,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { TechnicianStats } from "@/types";

export function TechnicianStatsCards({
  stats,
  isLoading,
}: {
  stats: TechnicianStats | undefined;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <output
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Loading technician stats"
      >
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-28 w-full rounded-lg" />
        ))}
      </output>
    );
  }

  const cards = [
    {
      label: "Completed jobs",
      value: stats?.completedJobs ?? 0,
      icon: CircleCheck,
    },
    {
      label: "Average rating",
      value:
        stats?.averageRating === null || stats?.averageRating === undefined
          ? "No ratings yet"
          : stats.averageRating.toFixed(1),
      icon: Star,
    },
    {
      label: "Total reviews",
      value: stats?.totalReviews ?? 0,
      icon: UserRoundCheck,
    },
    {
      label: "Assignments",
      value: stats?.totalAssignments ?? 0,
      icon: BriefcaseBusiness,
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <section
            key={card.label}
            className="rounded-lg border border-border bg-surface p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <Icon
                aria-hidden="true"
                className="size-4 text-muted-foreground"
              />
            </div>
            <p className="mt-4 font-mono text-2xl tabular-nums text-foreground">
              {typeof card.value === "number"
                ? card.value.toLocaleString("en-BD")
                : card.value}
            </p>
          </section>
        );
      })}
    </div>
  );
}
