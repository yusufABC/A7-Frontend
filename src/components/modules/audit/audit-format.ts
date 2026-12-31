import { AUDIT_ACTION_LABELS, type AuditAction } from "@/types";

export type AuditActionGroup =
  | "request"
  | "assignment"
  | "estimate"
  | "workOrder"
  | "payment"
  | "userAdmin"
  | "application";

/** Color grouping from docs/plan/16-F15-audit-logs.md. */
const ACTION_GROUPS: Record<AuditAction, AuditActionGroup> = {
  REQUEST_CREATED: "request",
  REQUEST_APPROVED: "request",
  REQUEST_DECLINED: "request",
  REQUEST_CANCELLED: "request",
  TECHNICIAN_ASSIGNED: "assignment",
  ASSIGNMENT_ACCEPTED: "assignment",
  ASSIGNMENT_REJECTED: "assignment",
  ASSIGNMENT_REPLACED: "assignment",
  ESTIMATE_SENT: "estimate",
  ESTIMATE_REVISION_REQUESTED: "estimate",
  ESTIMATE_APPROVED: "estimate",
  ESTIMATE_REJECTED: "estimate",
  WORK_ORDER_STARTED: "workOrder",
  WORK_ORDER_COMPLETED: "workOrder",
  WORK_ORDER_CANCELLED: "workOrder",
  APPOINTMENT_SCHEDULED: "workOrder",
  APPOINTMENT_RESCHEDULED: "workOrder",
  APPOINTMENT_CANCELLED: "workOrder",
  INVOICE_GENERATED: "payment",
  PAYMENT_STARTED: "payment",
  PAYMENT_PAID: "payment",
  PAYMENT_FAILED: "payment",
  USER_SUSPENDED: "userAdmin",
  USER_ACTIVATED: "userAdmin",
  USER_ROLE_UPDATED: "userAdmin",
  RECORD_DELETED: "userAdmin",
  TECHNICIAN_APPLICATION_SUBMITTED: "application",
  TECHNICIAN_APPROVED: "application",
  TECHNICIAN_REJECTED: "application",
};

export function isKnownAuditAction(action: string): action is AuditAction {
  return Object.hasOwn(AUDIT_ACTION_LABELS, action);
}

/** Unknown/new backend actions keep their raw value instead of breaking. */
export function auditActionLabel(action: string): string {
  return isKnownAuditAction(action) ? AUDIT_ACTION_LABELS[action] : action;
}

export function auditActionGroup(action: string): AuditActionGroup | null {
  return isKnownAuditAction(action) ? ACTION_GROUPS[action] : null;
}

/** Short display form for long IDs; the full value stays copyable. */
export function shortId(id: string): string {
  if (id.length <= 12) return id;
  return `${id.slice(0, 8)}…`;
}

/** Pretty-printed metadata, or null when there is nothing to show. */
export function prettyMetadata(metadata: unknown): string | null {
  if (metadata === null || metadata === undefined) return null;
  try {
    const text = JSON.stringify(metadata, null, 2);
    return text && text !== "null" && text !== "{}" ? text : null;
  } catch {
    return null;
  }
}

/** Single-line metadata preview for the table cell. */
export function metadataPreview(metadata: unknown): string {
  if (metadata === null || metadata === undefined) return "No extra details";
  try {
    const text = JSON.stringify(metadata);
    return !text || text === "null" || text === "{}"
      ? "No extra details"
      : text;
  } catch {
    return "No extra details";
  }
}
