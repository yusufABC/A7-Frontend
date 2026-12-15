import { z } from "zod";

/**
 * Form values keep quantity and unitPrice as raw strings so an input can be
 * cleared while typing. They are converted to numbers once, on submit.
 */
export const estimateItemFormSchema = z.object({
  rowId: z.string(),
  name: z.string().trim().min(1, "Add a name for this item"),
  quantity: z
    .string()
    .trim()
    .min(1, "Enter a quantity")
    .refine((value) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed > 0;
    }, "Quantity must be greater than zero"),
  unitPrice: z
    .string()
    .trim()
    .min(1, "Enter an amount")
    .refine((value) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed >= 0;
    }, "Amount cannot be negative"),
  type: z.enum(["LABOR", "MATERIAL"]),
  customerProvided: z.boolean(),
});

export const createEstimateFormSchema = z.object({
  validUntil: z.string(),
  items: z
    .array(estimateItemFormSchema)
    .min(1, "Add at least one estimate item"),
});

export const requestEstimateRevisionSchema = z
  .object({
    note: z.string().trim().max(1000, "Note must be 1000 characters or fewer"),
  })
  .strict();

export type CreateEstimateFormValues = z.infer<typeof createEstimateFormSchema>;
export type EstimateItemFormValue = z.infer<typeof estimateItemFormSchema>;
export type EstimateItemField = "name" | "quantity" | "unitPrice";
export type EstimateRowErrors = Partial<Record<EstimateItemField, string>>;
