import { z } from "zod";
import type {
  CreateServicePayload,
  Service,
  UpdateServicePayload,
} from "@/types";

const decimalAmountSchema = z
  .string()
  .trim()
  .regex(
    /^\d+(\.\d{1,2})?$/,
    "basePriceAmount must be a valid amount with up to 2 decimal places",
  )
  .refine((value) => Number(value) > 0, {
    message: "basePriceAmount must be greater than 0",
  });

const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(150, "Name must be at most 150 characters");

const descriptionSchema = z
  .string()
  .trim()
  .max(2000, "Description must be at most 2000 characters");

const requiredSkillSchema = z
  .string()
  .trim()
  .min(1, "Required skill is required")
  .max(100, "Required skill must be at most 100 characters");

/**
 * Payload schemas mirror the backend `CreateServiceSchema` and
 * `UpdateServiceSchema`, including the one-field minimum on updates.
 */
export const createServiceSchema = z
  .object({
    name: nameSchema,
    description: descriptionSchema.optional(),
    requiredSkill: requiredSkillSchema,
    basePriceAmount: decimalAmountSchema,
    estimatedDurationMinutes: z.coerce
      .number()
      .int("Estimated duration must be a whole number")
      .positive("Estimated duration must be a positive integer"),
    isActive: z.boolean().optional(),
  })
  .strict();

export const updateServiceSchema = z
  .object({
    name: nameSchema.optional(),
    description: descriptionSchema.nullable().optional(),
    requiredSkill: requiredSkillSchema.optional(),
    basePriceAmount: decimalAmountSchema.optional(),
    estimatedDurationMinutes: z.coerce
      .number()
      .int("Estimated duration must be a whole number")
      .positive("Estimated duration must be a positive integer")
      .optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field is required",
  });

/** Admin form keeps numeric inputs as strings so blank fields stay editable. */
export const serviceFormSchema = z.object({
  name: nameSchema,
  description: descriptionSchema,
  requiredSkill: requiredSkillSchema,
  basePriceAmount: decimalAmountSchema,
  estimatedDurationMinutes: z
    .string()
    .trim()
    .min(1, "Estimated duration is required")
    .regex(/^\d+$/, "Estimated duration must be a whole number")
    .refine((value) => Number(value) > 0, {
      message: "Estimated duration must be a positive integer",
    }),
  isActive: z.boolean(),
});

export type ServiceFormValues = z.infer<typeof serviceFormSchema>;

export function serviceFormDefaults(
  service?: Service | null,
): ServiceFormValues {
  if (!service) {
    return {
      name: "",
      description: "",
      requiredSkill: "",
      basePriceAmount: "",
      estimatedDurationMinutes: "",
      isActive: true,
    };
  }

  return {
    name: service.name,
    description: service.description ?? "",
    requiredSkill: service.requiredSkill,
    basePriceAmount: service.basePriceAmount,
    estimatedDurationMinutes: String(service.estimatedDurationMinutes),
    isActive: service.isActive,
  };
}

/** True when the form differs from the saved service (for dirty checking). */
export function hasServiceChanges(
  values: ServiceFormValues,
  service: Service,
): boolean {
  return (
    values.name.trim() !== service.name.trim() ||
    values.description.trim() !== (service.description ?? "").trim() ||
    values.requiredSkill.trim() !== service.requiredSkill.trim() ||
    values.basePriceAmount.trim() !== service.basePriceAmount ||
    values.estimatedDurationMinutes.trim() !==
      String(service.estimatedDurationMinutes) ||
    values.isActive !== service.isActive
  );
}

export function buildCreateServicePayload(
  values: ServiceFormValues,
): CreateServicePayload {
  const description = values.description.trim();
  const payload: CreateServicePayload = {
    name: values.name.trim(),
    requiredSkill: values.requiredSkill.trim(),
    basePriceAmount: values.basePriceAmount.trim(),
    estimatedDurationMinutes: Number(values.estimatedDurationMinutes),
    isActive: values.isActive,
  };
  if (description) payload.description = description;
  return payload;
}

/** Returns null when nothing changed; callers surface the one-field minimum. */
export function buildUpdateServicePayload(
  values: ServiceFormValues,
  service: Service,
): UpdateServicePayload | null {
  const payload: UpdateServicePayload = {};
  const nextDescription = values.description.trim();
  const currentDescription = (service.description ?? "").trim();
  const minutes = Number(values.estimatedDurationMinutes);

  if (values.name.trim() !== service.name.trim()) {
    payload.name = values.name.trim();
  }
  if (nextDescription !== currentDescription) {
    payload.description = nextDescription === "" ? null : nextDescription;
  }
  if (values.requiredSkill.trim() !== service.requiredSkill.trim()) {
    payload.requiredSkill = values.requiredSkill.trim();
  }
  if (values.basePriceAmount.trim() !== service.basePriceAmount) {
    payload.basePriceAmount = values.basePriceAmount.trim();
  }
  if (minutes !== service.estimatedDurationMinutes) {
    payload.estimatedDurationMinutes = minutes;
  }
  if (values.isActive !== service.isActive) {
    payload.isActive = values.isActive;
  }

  return Object.keys(payload).length === 0 ? null : payload;
}
