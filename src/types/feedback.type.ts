export type FeedbackSortField = "createdAt" | "rating";
export type FeedbackSortOrder = "asc" | "desc";

export interface FeedbackListParams {
  page?: number;
  limit?: number;
  sortBy?: FeedbackSortField;
  sortOrder?: FeedbackSortOrder;
}

/**
 * A review row from `GET /technicians/:id/feedbacks` and
 * `GET /technicians/me/feedbacks`.
 */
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

/** Feedback embedded in the work order detail payload. */
export interface WorkOrderFeedback {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

/** Body for `POST /work-orders/:id/feedback`. */
export interface SubmitFeedbackPayload {
  rating: number;
  comment?: string;
}
