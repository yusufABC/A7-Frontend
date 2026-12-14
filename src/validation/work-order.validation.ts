import { z } from "zod";
import type { WorkOrderStatus } from "@/types";

export const WORK_ORDER_STATUSES: WorkOrderStatus[] = [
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

export const cancelWorkOrderSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "A cancellation reason is required.")
    .max(500),
});

export const serviceReportSchema = z.object({
  diagnosis: z.string().trim().min(1, "Enter the diagnosis."),
  workPerformed: z.string().trim().min(1, "Describe the work performed."),
  laborHours: z.number().positive("Labor hours must be greater than zero."),
  notes: z.string().trim(),
  items: z.array(
    z.object({
      name: z.string().trim().min(1, "Enter an item name."),
      quantity: z.number().positive("Quantity must be greater than zero."),
      customerProvided: z.boolean(),
    }),
  ),
});

export const MAX_REPORT_ATTACHMENTS = 5;
export const MAX_REPORT_ATTACHMENT_BYTES = 5 * 1024 * 1024;
export const REPORT_ATTACHMENT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;
export const REPORT_ATTACHMENT_ACCEPT = REPORT_ATTACHMENT_MIME_TYPES.join(",");
