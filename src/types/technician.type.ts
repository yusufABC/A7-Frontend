/** Working-day flags stored in `TechnicianProfile.workingDays` (JSON column). */
export interface TechnicianWorkingDays {
  sun?: boolean;
  mon?: boolean;
  tue?: boolean;
  wed?: boolean;
  thu?: boolean;
  fri?: boolean;
  sat?: boolean;
}

/** Mirrors the public payload from `GET /technicians/:id`. */
export interface PublicTechnician {
  id: string;
  name: string;
  imageUrl: string;
  professionalTitle: string;
  yearsOfExperience: number;
  bio: string | null;
  /** JSON column; the backend validates it as a string array. */
  skills: string[] | null;
  serviceAreas: string[] | null;
  /**
   * The public endpoint does not return availability yet. Kept optional so the
   * profile renders it as soon as the backend starts including it.
   */
  workingDays?: TechnicianWorkingDays | null;
  preferredHours?: string | null;
  averageRating: number | null;
  totalReviews: number;
}

export type { TechnicianFeedback } from "./feedback.type";

/**
 * Rating fields from `GET /technicians/me/profile` used by the reviews page.
 * The endpoint returns the full technician profile alongside these fields.
 */
export interface MyTechnicianProfileSummary {
  id: string;
  professionalTitle: string;
  yearsOfExperience: number;
  bio: string | null;
  skills: string[] | null;
  serviceAreas: string[] | null;
  workingDays: TechnicianWorkingDays | null;
  preferredHours: string | null;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    imageUrl: string;
  };
  averageRating: number | null;
  totalReviews: number;
}

export interface TechnicianStats {
  assignmentsByStatus: Record<
    "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED",
    number
  >;
  totalAssignments: number;
  completedJobs: number;
  averageRating: number | null;
  totalReviews: number;
}

export interface UpdateTechnicianProfilePayload {
  professionalTitle?: string;
  yearsOfExperience?: number;
  bio?: string | null;
  skills?: string[];
  serviceAreas?: string[];
  workingDays?: TechnicianWorkingDays;
  preferredHours?: string;
}

export interface AdminTechnicianListItem {
  id: string;
  professionalTitle: string;
  yearsOfExperience: number;
  bio: string | null;
  skills: string[] | null;
  serviceAreas: string[] | null;
  workingDays: TechnicianWorkingDays | null;
  preferredHours: string | null;
  averageRating: number | null;
  totalReviews: number;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    imageUrl: string;
    status: "ACTIVE" | "SUSPENDED" | "DELETED";
  };
}

export type TechnicianSortField =
  | "professionalTitle"
  | "yearsOfExperience"
  | "createdAt"
  | "updatedAt";

export interface TechnicianListParams {
  page?: number;
  limit?: number;
  searchTerm?: string;
  sortBy?: TechnicianSortField;
  sortOrder?: "asc" | "desc";
}

export interface AdminUpdateTechnicianPayload
  extends UpdateTechnicianProfilePayload {
  isDeleted?: true;
}
