import { z } from "zod";

/**
 * Client-side mirror of the documented auth rules. The backend has no Zod
 * middleware for auth, so these schemas are the only guard before the request.
 */

export const emailField = z.email("Enter a valid email address");

export const nameField = z
  .string()
  .trim()
  .min(2, "Enter your full name")
  .max(100, "Keep your name under 100 characters");

export const phoneField = z
  .string()
  .trim()
  .regex(/^\+?[0-9\s-]{6,20}$/, "Enter a valid phone number");

export const passwordField = z
  .string()
  .min(8, "Use at least 8 characters")
  .regex(/[A-Za-z]/, "Add at least one letter")
  .regex(/[0-9]/, "Add at least one number");

export const otpField = z.string().regex(/^\d{6}$/, "Enter the 6-digit code");

export const loginSchema = z.object({
  email: emailField,
  // Sign-in only checks presence: existing accounts may predate the policy.
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z
  .object({
    name: nameField,
    email: emailField,
    phone: phoneField,
    password: passwordField,
    confirmPassword: z.string().min(1, "Repeat your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const verifyEmailSchema = z.object({
  email: emailField,
  otp: otpField,
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z
  .object({
    otp: otpField,
    newPassword: passwordField,
    confirmPassword: z.string().min(1, "Repeat your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type VerifyEmailValues = z.infer<typeof verifyEmailSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
