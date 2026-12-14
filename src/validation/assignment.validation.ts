import { z } from "zod";

const futureDateTime = z
  .string()
  .datetime({ offset: true })
  .refine((value) => new Date(value).getTime() > Date.now(), {
    message: "Choose a time in the future.",
  });

export const rejectAssignmentSchema = z.object({
  rejectionReason: z
    .string()
    .trim()
    .min(1, "Enter a reason for rejecting this assignment.")
    .max(500, "The reason must be 500 characters or fewer."),
});

export const assignTechnicianSchema = z.object({
  technicianId: z.string().trim().min(1, "Choose a technician."),
  startTime: futureDateTime,
});

export const rescheduleAppointmentSchema = z
  .object({
    startTime: futureDateTime,
    endTime: z.string().datetime({ offset: true }),
  })
  .refine(
    (value) =>
      new Date(value.endTime).getTime() > new Date(value.startTime).getTime(),
    { message: "End time must be after start time.", path: ["endTime"] },
  );
