import { z } from "zod";

/**
 * Client mirror of `service-request.validation.ts` in the backend. The backend
 * composes the same rules, so a client pass should never be rejected for shape.
 */

export const MAX_ATTACHMENTS = 3;
export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
/** Matches `uploadAttachments` in the backend multer config. */
export const ATTACHMENT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;

export const ATTACHMENT_ACCEPT = ATTACHMENT_MIME_TYPES.join(",");

export const MAX_DESCRIPTION_LENGTH = 2000;
export const MAX_REASON_LENGTH = 500;

export const createServiceRequestSchema = z.object({
  serviceId: z.string().trim().min(1, "Choose a service"),
  description: z
    .string()
    .trim()
    .min(1, "Describe what needs fixing")
    .max(
      MAX_DESCRIPTION_LENGTH,
      `Keep the description under ${MAX_DESCRIPTION_LENGTH} characters`,
    ),
  // `datetime-local` value; an empty string means "no preference".
  preferredDateTime: z
    .string()
    .refine(
      (value) => value.length === 0 || !Number.isNaN(new Date(value).getTime()),
      "Enter a valid date and time",
    ),
});

export const cancelServiceRequestSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(
      MAX_REASON_LENGTH,
      `Keep the reason under ${MAX_REASON_LENGTH} characters`,
    ),
});

export const declineServiceRequestSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "Give the customer a reason")
    .max(
      MAX_REASON_LENGTH,
      `Keep the reason under ${MAX_REASON_LENGTH} characters`,
    ),
});

export type CreateServiceRequestValues = z.infer<
  typeof createServiceRequestSchema
>;
export type CancelServiceRequestValues = z.infer<
  typeof cancelServiceRequestSchema
>;
export type DeclineServiceRequestValues = z.infer<
  typeof declineServiceRequestSchema
>;
