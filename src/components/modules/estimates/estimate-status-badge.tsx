import { cn } from "@/lib/utils";
import type { EstimateStatus } from "@/types/estimate.type";

const statusPresentation: Record<EstimateStatus, string> = {
  SENT: "border-signal-warning/30 bg-signal-warning-surface text-signal-warning",
  REVISION_REQUESTED:
    "border-signal-info/30 bg-signal-info-surface text-signal-info",
  SUPERSEDED: "border-border bg-surface-muted text-muted-foreground",
  APPROVED:
    "border-signal-success/30 bg-signal-success-surface text-signal-success",
  REJECTED:
    "border-signal-danger/30 bg-signal-danger-surface text-signal-danger",
  EXPIRED: "border-border bg-surface-muted text-muted-foreground",
};

export const estimateStatusLabel: Record<EstimateStatus, string> = {
  SENT: "Sent",
  REVISION_REQUESTED: "Revision requested",
  SUPERSEDED: "Replaced",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
};

export function EstimateStatusBadge({ status }: { status: EstimateStatus }) {
  return (
    <span
      className={cn(
        "inline-flex min-h-7 items-center gap-2 rounded-full border px-2.5 text-xs font-medium",
        statusPresentation[status],
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {estimateStatusLabel[status]}
    </span>
  );
}
