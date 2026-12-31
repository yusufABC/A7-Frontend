/** Mirrors the `Service` model in `prisma/schema/service.prisma`. */
export interface Service {
  id: string;
  name: string;
  description: string | null;
  requiredSkill: string;
  /** Prisma Decimal is serialized as a string. */
  basePriceAmount: string;
  estimatedDurationMinutes: number;
  isActive: boolean;
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ServiceSortField =
  | "name"
  | "basePriceAmount"
  | "estimatedDurationMinutes"
  | "isActive"
  | "isDeleted"
  | "createdAt"
  | "updatedAt";

export type ServiceSortOrder = "asc" | "desc";

/** The backend validator expects the strings `"true"` / `"false"`. */
export type ServiceActiveFilter = "true" | "false";

export interface ServiceListParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  sortBy?: ServiceSortField;
  sortOrder?: ServiceSortOrder;
  isActive?: ServiceActiveFilter;
}

export interface CreateServicePayload {
  name: string;
  description?: string;
  requiredSkill: string;
  basePriceAmount: string;
  estimatedDurationMinutes: number;
  isActive?: boolean;
}

export interface UpdateServicePayload {
  name?: string;
  description?: string | null;
  requiredSkill?: string;
  basePriceAmount?: string;
  estimatedDurationMinutes?: number;
  isActive?: boolean;
}
