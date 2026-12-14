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

/** Row shape from `GET /technicians/:id/feedbacks`. */
export interface TechnicianFeedback {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  customer: {
    name: string;
    imageUrl: string;
  };
}
