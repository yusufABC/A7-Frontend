import { z } from "zod";

export const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;
export const PROFILE_IMAGE_MIME_TYPES = ["image/jpeg", "image/png"] as const;
export const PROFILE_IMAGE_ACCEPT = PROFILE_IMAGE_MIME_TYPES.join(",");

export const PROFILE_PHONE_PATTERN = /^\+?[0-9\s-]{6,20}$/;

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || PROFILE_PHONE_PATTERN.test(value),
      "Enter a valid phone number, for example +880 1712-345678",
    ),
});

export const updateAddressSchema = z
  .object({
    addressLine: z
      .string()
      .trim()
      .max(255, "Address line must be at most 255 characters"),
    city: z.string().trim().max(100, "City must be at most 100 characters"),
    district: z
      .string()
      .trim()
      .max(100, "District must be at most 100 characters"),
    postalCode: z
      .string()
      .trim()
      .max(20, "Postal code must be at most 20 characters"),
  })
  .refine(
    (value) =>
      value.addressLine.length > 0 ||
      value.city.length > 0 ||
      value.district.length > 0 ||
      value.postalCode.length > 0,
    {
      message:
        "Enter at least one address field so customers know where to receive service",
      path: ["addressLine"],
    },
  );

export const updateUserRoleSchema = z.object({
  role: z.enum(["CUSTOMER", "TECHNICIAN", "MANAGER", "ADMIN"]),
});

export type UpdateProfileValues = z.infer<typeof updateProfileSchema>;
export type UpdateAddressValues = z.infer<typeof updateAddressSchema>;

/** Client-side check that mirrors the backend multer filter and size limit. */
export function validateProfileImage(file: File): string | undefined {
  if (!(PROFILE_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return `${file.name}: use a JPEG or PNG image.`;
  }
  if (file.size > MAX_PROFILE_IMAGE_BYTES) {
    return `${file.name}: keep the image at 5 MB or less.`;
  }
  return undefined;
}
