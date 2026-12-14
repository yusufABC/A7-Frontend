import type { VariantProps } from "class-variance-authority";
import { Badge, BadgeDot, type badgeVariants } from "@/components/ui/badge";
import type { WorkOrderStatus } from "@/types";

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export const WORK_ORDER_STATUS_LABELS: Record<WorkOrderStatus, string> = {
  AWAITING_ASSIGNMENT: "Awaiting assignment",
  ASSIGNED: "Assigned",
  SCHEDULED: "Scheduled",
  ARRIVED: "Technician arrived",
  AWAITING_ESTIMATE_APPROVAL: "Awaiting estimate approval",
  ESTIMATE_APPROVED: "Estimate approved",
  IN_PROGRESS: "In progress",
  WORK_COMPLETED: "Work completed",
  COMPLETED: "Completed",
  CLOSED_NO_WORK: "Closed, no work",
  CANCELLED: "Cancelled",
};

const variants: Record<WorkOrderStatus, BadgeVariant> = {
  AWAITING_ASSIGNMENT: "warning",
  ASSIGNED: "assigned",
  SCHEDULED: "info",
  ARRIVED: "arrived",
  AWAITING_ESTIMATE_APPROVAL: "warning",
  ESTIMATE_APPROVED: "info",
  IN_PROGRESS: "warning",
  WORK_COMPLETED: "neutral",
  COMPLETED: "success",
  CLOSED_NO_WORK: "neutral",
  CANCELLED: "danger",
};

export function WorkOrderStatusBadge({ status }: { status: WorkOrderStatus }) {
  return (
    <Badge variant={variants[status]}>
      <BadgeDot />
      {WORK_ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}
