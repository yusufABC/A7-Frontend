import type { ApiMeta } from "./api.type";

export const NOTIFICATION_CATEGORIES = [
  "ASSIGNMENT",
  "ESTIMATE",
  "PAYMENT",
  "COMPLETION",
] as const;

/** Mirrors `NotificationCategory` in `prisma/schema/enums.prisma`. */
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

export const NOTIFICATION_CATEGORY_LABELS: Record<
  NotificationCategory,
  string
> = {
  ASSIGNMENT: "Assignment",
  ESTIMATE: "Estimate",
  PAYMENT: "Payment",
  COMPLETION: "Completion",
};

export type NotificationSortField = "createdAt" | "updatedAt";
export type NotificationSortOrder = "asc" | "desc";

/**
 * The backend preprocesses `isRead` from the strings `"true"` / `"false"`;
 * a boolean query value is rejected by the validator.
 */
export type NotificationReadFilter = "true" | "false";

/** Mirrors the `Notification` model in `prisma/schema/notification.prisma`. */
export interface Notification {
  id: string;
  category: NotificationCategory;
  title: string | null;
  message: string;
  isRead: boolean;
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface NotificationListParams {
  page?: number;
  limit?: number;
  isRead?: NotificationReadFilter;
  category?: NotificationCategory;
  sortBy?: NotificationSortField;
  sortOrder?: NotificationSortOrder;
}

export interface NotificationListResult {
  items: Notification[];
  meta?: ApiMeta;
}
