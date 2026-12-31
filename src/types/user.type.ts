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
  imagePublicId: string;
  addressLine: string | null;
  city: string | null;
  district: string | null;
  postalCode: string | null;
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * `GET /auth/me` includes the technician profile. Only the fields auth needs
 * are listed here; F11 owns the full technician profile type.
 */
export interface TechnicianSummary {
  id: string;
  professionalTitle: string;
  yearsOfExperience: number;
  bio: string | null;
  isDeleted: boolean;
}

export interface MeUser extends User {
  technician: TechnicianSummary | null;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
}

export interface UpdateAddressPayload {
  addressLine?: string;
  city?: string;
  district?: string;
  postalCode?: string;
}

export type UserSortField =
  | "name"
  | "email"
  | "role"
  | "status"
  | "createdAt"
  | "updatedAt";

export interface UserListParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  role?: Role;
  status?: UserStatus;
  sortBy?: UserSortField;
  sortOrder?: "asc" | "desc";
}

export interface UpdateUserRolePayload {
  role: Role;
}

export const ROLES: Role[] = ["CUSTOMER", "TECHNICIAN", "MANAGER", "ADMIN"];

export const ROLE_LABELS: Record<Role, string> = {
  CUSTOMER: "Customer",
  TECHNICIAN: "Technician",
  MANAGER: "Manager",
  ADMIN: "Admin",
};

export const USER_STATUSES: UserStatus[] = ["ACTIVE", "SUSPENDED", "DELETED"];

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
  DELETED: "Deleted",
};

export const AUTH_PROVIDER_LABELS: Record<AuthProvider, string> = {
  GOOGLE: "Google",
  CREDENTIAL: "Email and password",
};
