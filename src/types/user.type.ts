/** Mirrors `prisma/schema/enums.prisma` — do not invent UI-only values. */
export type Role = "CUSTOMER" | "TECHNICIAN" | "MANAGER" | "ADMIN";

export type UserStatus = "ACTIVE" | "SUSPENDED" | "DELETED";

export type AuthProvider = "GOOGLE" | "CREDENTIAL";

export interface User {
  id: string;
  name: string;
  email: string;
  googleId: string | null;
  authProvider: AuthProvider;
  emailVerified: boolean;
  role: Role;
  status: UserStatus;
  needPasswordChange: boolean;
  phone: string | null;
  imageUrl: string;
  addressLine: string | null;
  city: string | null;
  district: string | null;
  postalCode: string | null;
  createdAt: string;
  updatedAt: string;
}

export const ROLE_LABELS: Record<Role, string> = {
  CUSTOMER: "Customer",
  TECHNICIAN: "Technician",
  MANAGER: "Manager",
  ADMIN: "Admin",
};
