import { z } from "zod";

/** Mirrors the backend `POST /work-orders/:id/feedback` rules. */
export const feedbackFormSchema = z.object({
  rating: z
    .number({ error: "Choose a rating from 1 to 5." })
    .int("Rating must be a whole number.")
    .min(1, "Choose a rating from 1 to 5.")
    .max(5, "Choose a rating from 1 to 5."),
  comment: z
    .string()
    .trim()
    .max(1000, "Comment must be 1000 characters or fewer."),
});

export type FeedbackFormValues = z.infer<typeof feedbackFormSchema>;
