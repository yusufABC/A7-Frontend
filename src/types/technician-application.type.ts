/** Technician application domain types matching the F10 API contract. */
export type TechnicianApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface TechnicianWorkingDays {
  sun?: boolean;
  mon?: boolean;
  tue?: boolean;
  wed?: boolean;
  thu?: boolean;
  fri?: boolean;
  sat?: boolean;
}

export interface TechnicianApplicationFile {
  url: string;
  publicId: string;
}

export interface TechnicianApplicationUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  imageUrl: string;
  role: "CUSTOMER";
  status: "ACTIVE" | "SUSPENDED" | "DELETED";
}

export interface TechnicianApplication {
  id: string;
  status: TechnicianApplicationStatus;
  professionalTitle: string;
  yearsOfExperience: number;
  bio: string | null;
  skills: string[] | null;
  serviceAreas: string[] | null;
  workingDays: TechnicianWorkingDays | null;
  preferredHours: string | null;
  resume: string | null;
  resumePublicId: string | null;
  additionalFiles: TechnicianApplicationFile[] | null;
  reviewedBy: string | null;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  deletedAt: string | null;
  userId: string;
  user?: TechnicianApplicationUser;
}

export interface CreateTechnicianApplicationPayload {
  professionalTitle: string;
  yearsOfExperience: number;
  bio?: string | null;
  skills: string[];
  serviceAreas: string[];
  workingDays?: TechnicianWorkingDays | null;
  preferredHours?: string | null;
}

export type TechnicianApplicationSortField =
  | "status"
  | "professionalTitle"
  | "yearsOfExperience"
  | "createdAt"
  | "updatedAt";

export interface TechnicianApplicationListParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  status?: TechnicianApplicationStatus;
  sortBy?: TechnicianApplicationSortField;
  sortOrder?: "asc" | "desc";
}

export interface ApproveTechnicianApplicationPayload {
  reviewNote?: string;
}

export interface RejectTechnicianApplicationPayload {
  reviewNote: string;
}
