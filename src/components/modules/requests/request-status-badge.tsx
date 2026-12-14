import type { VariantProps } from "class-variance-authority";
import { Badge, BadgeDot, type badgeVariants } from "@/components/ui/badge";
import type { ServiceRequestStatus, WorkOrderStatus } from "@/types";

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export const SERVICE_REQUEST_STATUS_LABELS: Record<
  ServiceRequestStatus,
  string
> = {
  PENDING_REVIEW: "Pending review",
  APPROVED: "Approved",
  DECLINED: "Declined",
  COMPLETED: "Completed",
  CLOSED_NO_WORK: "Closed, no work",
  CANCELLED: "Cancelled",
};

export const SERVICE_REQUEST_STATUSES: ServiceRequestStatus[] = [
  "PENDING_REVIEW",
  "APPROVED",
  "COMPLETED",
  "DECLINED",
  "CANCELLED",
  "CLOSED_NO_WORK",
];

/** Status map from design-system/fsms/MASTER.md §8. */
const REQUEST_STATUS_VARIANTS: Record<ServiceRequestStatus, BadgeVariant> = {
  PENDING_REVIEW: "warning",
  APPROVED: "info",
  DECLINED: "danger",
  COMPLETED: "success",
  CLOSED_NO_WORK: "neutral",
  CANCELLED: "neutral",
};

export function RequestStatusBadge({
  status,
}: {
  status: ServiceRequestStatus;
}) {
  return (
    <Badge variant={REQUEST_STATUS_VARIANTS[status]}>
      <BadgeDot />
      {SERVICE_REQUEST_STATUS_LABELS[status]}
    </Badge>
  );
}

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

const WORK_ORDER_STATUS_VARIANTS: Record<WorkOrderStatus, BadgeVariant> = {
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
  CANCELLED: "neutral",
};

export function WorkOrderStatusBadge({ status }: { status: WorkOrderStatus }) {
  return (
    <Badge variant={WORK_ORDER_STATUS_VARIANTS[status]}>
      <BadgeDot />
      {WORK_ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}
