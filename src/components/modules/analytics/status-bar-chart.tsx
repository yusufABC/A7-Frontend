import { cn } from "cn";
import { WORK_ORDER_STATUS_LABELS } from "@/components/modules/work-orders/work-order-status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { WorkOrderAnalytics, WorkOrderStatus } from "@/types";

/** Pipeline order keeps the chart readable like a dispatch board column. */
const STATUS_ORDER: WorkOrderStatus[] = [
  "AWAITING_ASSIGNMENT",
  "ASSIGNED",
  "SCHEDULED",
  "ARRIVED",
  "AWAITING_ESTIMATE_APPROVAL",
  "ESTIMATE_APPROVED",
  "IN_PROGRESS",
  "WORK_COMPLETED",
  "COMPLETED",
  "CLOSED_NO_WORK",
  "CANCELLED",
];

const STATUS_BAR: Record<WorkOrderStatus, string> = {
  AWAITING_ASSIGNMENT: "bg-signal-warning",
  ASSIGNED: "bg-signal-assigned",
  SCHEDULED: "bg-signal-info",
  ARRIVED: "bg-signal-arrived",
  AWAITING_ESTIMATE_APPROVAL: "bg-signal-warning",
  ESTIMATE_APPROVED: "bg-signal-info",
  IN_PROGRESS: "bg-primary",
  WORK_COMPLETED: "bg-signal-neutral",
  COMPLETED: "bg-signal-done",
  CLOSED_NO_WORK: "bg-signal-neutral",
  CANCELLED: "bg-signal-neutral",
};

const LOADING_ROWS = ["a", "b", "c", "d", "e", "f"] as const;

/**
 * Work-order distribution as horizontal bars. Bars are scaled to the largest
 * count; the label and count beside each bar are the accessible text fallback.
 */
export function StatusBarChart({
  data,
  isLoading,
}: {
  data: WorkOrderAnalytics | undefined;
  isLoading: boolean;
}) {
  const rows = STATUS_ORDER.map((status) => ({
    status,
    label: WORK_ORDER_STATUS_LABELS[status],
    count: data?.statusCounts?.[status] ?? 0,
  }));
  const total = data?.total ?? 0;
  const max = rows.reduce((highest, row) => Math.max(highest, row.count), 0);

  return (
    <section
      aria-labelledby="work-order-status-heading"
      className="rounded-lg border border-border bg-surface p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="work-order-status-heading"
            className="text-sm font-semibold text-foreground"
          >
            Work orders by status
          </h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Distribution of all open and closed work orders.
          </p>
        </div>
        {!isLoading && total > 0 ? (
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            <span className="text-foreground">
              {total.toLocaleString("en-BD")}
            </span>{" "}
            total
          </p>
        ) : null}
      </div>

      {isLoading ? (
        <output
          aria-label="Loading work-order status counts"
          className="mt-5 block space-y-4"
        >
          {LOADING_ROWS.map((row) => (
            <div key={row}>
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-3.5 w-8" />
              </div>
              <Skeleton className="mt-2 h-2 w-full rounded-full" />
            </div>
          ))}
        </output>
      ) : total === 0 ? (
        <div className="mt-4 rounded-md border border-dashed border-border-strong px-4 py-8 text-center">
          <p className="text-sm font-medium text-foreground">No data yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Status counts appear after the first work order is created.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3.5">
          {rows.map((row) => {
            const width = max > 0 ? Math.max((row.count / max) * 100, 2) : 0;
            return (
              <li key={row.status}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm text-muted-foreground">
                    {row.label}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-foreground">
                    {row.count.toLocaleString("en-BD")}
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-muted"
                >
                  <div
                    className={cn(
                      "h-full rounded-full",
                      STATUS_BAR[row.status],
                    )}
                    style={{
                      width: row.count > 0 ? `${width}%` : "0%",
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
