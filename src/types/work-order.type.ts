/**
 * Shared work-order vocabulary. F05 owns the full work-order screens and will
 * extend this file; F04 only needs the status enum and the embedded summary.
 */
export type WorkOrderStatus =
  | "AWAITING_ASSIGNMENT"
  | "ASSIGNED"
  | "SCHEDULED"
  | "ARRIVED"
  | "AWAITING_ESTIMATE_APPROVAL"
  | "ESTIMATE_APPROVED"
  | "IN_PROGRESS"
  | "WORK_COMPLETED"
  | "COMPLETED"
  | "CLOSED_NO_WORK"
  | "CANCELLED";

export type AssignmentStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELLED";

export type AppointmentStatus = "SCHEDULED" | "CANCELLED";

export interface WorkOrderSummary {
  id: string;
  status: WorkOrderStatus;
}
