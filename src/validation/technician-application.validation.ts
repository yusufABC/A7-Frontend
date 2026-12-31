import { z } from "zod";

export const MAX_APPLICATION_FILES = 5;
export const MAX_APPLICATION_FILE_BYTES = 5 * 1024 * 1024;
export const APPLICATION_FILE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;
export const APPLICATION_FILE_ACCEPT = APPLICATION_FILE_MIME_TYPES.join(",");

export const PREFERRED_HOURS_PATTERN =
  /^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/;

/** Empty string means "not specified"; any entered value must be a full range. */
const preferredHoursSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || PREFERRED_HOURS_PATTERN.test(value),
    "Preferred hours must use HH:MM-HH:MM format",
  );

export const workingDaysSchema = z
  .object({
    sun: z.boolean().optional(),
    mon: z.boolean().optional(),
    tue: z.boolean().optional(),
    wed: z.boolean().optional(),
    thu: z.boolean().optional(),
    fri: z.boolean().optional(),
    sat: z.boolean().optional(),
  })
  .strict();

export const technicianApplicationSchema = z
  .object({
    professionalTitle: z
      .string()
      .trim()
      .min(2, "Professional title must be at least 2 characters")
      .max(150, "Professional title must be at most 150 characters"),
    yearsOfExperience: z
      .number()
      .int("Years of experience must be a whole number")
      .min(0, "Years of experience cannot be negative"),
    bio: z
      .string()
      .trim()
      .max(2000, "Bio must be at most 2000 characters")
      .optional()
      .default(""),
    skills: z
      .array(z.string().trim().min(1, "Skill cannot be empty"))
      .min(1, "At least one skill is required"),
    serviceAreas: z
      .array(z.string().trim().min(1, "Service area cannot be empty"))
      .min(1, "At least one service area is required"),
    workingDays: workingDaysSchema.nullable().optional(),
    preferredHours: preferredHoursSchema.optional().default(""),
  })
  .strict();

export const rejectTechnicianApplicationSchema = z.object({
  reviewNote: z
    .string()
    .trim()
    .min(1, "Review note is required")
    .max(1000, "Review note must be at most 1000 characters"),
});

export const approveTechnicianApplicationSchema = z.object({
  reviewNote: z
    .string()
    .trim()
    .max(1000, "Review note must be at most 1000 characters")
    .default(""),
});
