import type { ApiMeta } from "./api.type";
import type { Role } from "./user.type";

/** Mirrors the 29 `AuditAction` values from backend `utils/auditLog.ts`. */
export const AUDIT_ACTIONS = [
  "REQUEST_CREATED",
  "REQUEST_APPROVED",
  "REQUEST_DECLINED",
  "REQUEST_CANCELLED",
  "TECHNICIAN_ASSIGNED",
  "ASSIGNMENT_ACCEPTED",
  "ASSIGNMENT_REJECTED",
  "ASSIGNMENT_REPLACED",
  "ESTIMATE_SENT",
  "ESTIMATE_REVISION_REQUESTED",
  "ESTIMATE_APPROVED",
  "ESTIMATE_REJECTED",
  "WORK_ORDER_STARTED",
  "WORK_ORDER_COMPLETED",
  "WORK_ORDER_CANCELLED",
  "APPOINTMENT_SCHEDULED",
  "APPOINTMENT_RESCHEDULED",
  "APPOINTMENT_CANCELLED",
  "INVOICE_GENERATED",
  "PAYMENT_STARTED",
  "PAYMENT_PAID",
  "PAYMENT_FAILED",
  "USER_SUSPENDED",
  "USER_ACTIVATED",
  "USER_ROLE_UPDATED",
  "RECORD_DELETED",
  "TECHNICIAN_APPLICATION_SUBMITTED",
  "TECHNICIAN_APPROVED",
  "TECHNICIAN_REJECTED",
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  REQUEST_CREATED: "Request created",
  REQUEST_APPROVED: "Request approved",
  REQUEST_DECLINED: "Request declined",
  REQUEST_CANCELLED: "Request cancelled",
  TECHNICIAN_ASSIGNED: "Technician assigned",
  ASSIGNMENT_ACCEPTED: "Assignment accepted",
  ASSIGNMENT_REJECTED: "Assignment rejected",
  ASSIGNMENT_REPLACED: "Assignment replaced",
  ESTIMATE_SENT: "Estimate sent",
  ESTIMATE_REVISION_REQUESTED: "Estimate revision requested",
  ESTIMATE_APPROVED: "Estimate approved",
  ESTIMATE_REJECTED: "Estimate rejected",
  WORK_ORDER_STARTED: "Work order started",
  WORK_ORDER_COMPLETED: "Work order completed",
  WORK_ORDER_CANCELLED: "Work order cancelled",
  APPOINTMENT_SCHEDULED: "Appointment scheduled",
  APPOINTMENT_RESCHEDULED: "Appointment rescheduled",
  APPOINTMENT_CANCELLED: "Appointment cancelled",
  INVOICE_GENERATED: "Invoice generated",
  PAYMENT_STARTED: "Payment started",
  PAYMENT_PAID: "Payment paid",
  PAYMENT_FAILED: "Payment failed",
  USER_SUSPENDED: "User suspended",
  USER_ACTIVATED: "User activated",
  USER_ROLE_UPDATED: "User role updated",
  RECORD_DELETED: "Record deleted",
  TECHNICIAN_APPLICATION_SUBMITTED: "Application submitted",
  TECHNICIAN_APPROVED: "Technician approved",
  TECHNICIAN_REJECTED: "Technician rejected",
};

export type AuditLogSortField = "createdAt" | "action" | "entityType";
export type AuditLogSortOrder = "asc" | "desc";

export interface AuditLogActor {
  id: string;
  name: string;
  email: string;
  role: Role;
}

/** Mirrors the `AuditLog` model in `prisma/schema/audit.prisma`. */
export interface AuditLog {
  id: string;
  /** Backend stores a string; unknown future actions fall back to a neutral badge. */
  action: string;
  entityType: string;
  entityId: string;
  metadata: unknown | null;
  createdAt: string;
  userId: string | null;
  user: AuditLogActor | null;
}

export interface AuditLogListParams {
  page?: number;
  limit?: number;
  entityType?: string;
  action?: AuditAction;
  userId?: string;
  from?: string;
  to?: string;
  sortBy?: AuditLogSortField;
  sortOrder?: AuditLogSortOrder;
}

export interface AuditLogListResult {
  items: AuditLog[];
  meta?: ApiMeta;
}
