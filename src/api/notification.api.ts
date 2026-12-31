import apiClient from "@/lib/apiClient";
import type {
  ApiResponse,
  Notification,
  NotificationListParams,
  NotificationListResult,
} from "@/types";

function toQuery(
  params: NotificationListParams,
): Record<string, string | number> {
  const query: Record<string, string | number> = {};

  if (params.page !== undefined) query.page = params.page;
  if (params.limit !== undefined) query.limit = params.limit;
  if (params.isRead !== undefined) query.isRead = params.isRead;
  if (params.category) query.category = params.category;
  if (params.sortBy) query.sortBy = params.sortBy;
  if (params.sortOrder) query.sortOrder = params.sortOrder;

  return query;
}

/** `GET /notifications` — own notifications, newest first by default. */
export async function getNotifications(
  params: NotificationListParams = {},
): Promise<NotificationListResult> {
  const response = await apiClient<ApiResponse<Notification[]>>(
    "/notifications",
    { method: "GET", query: toQuery(params) },
  );

  return { items: response.data, meta: response.meta };
}

/** `PATCH /notifications/:id/read` — owner only. */
export async function markNotificationRead(id: string): Promise<Notification> {
  const response = await apiClient<ApiResponse<Notification>>(
    `/notifications/${id}/read`,
    { method: "PATCH" },
  );

  return response.data;
}

/** `PATCH /notifications/read-all` — marks every unread row of the owner. */
export async function markAllNotificationsRead(): Promise<{
  success: boolean;
}> {
  const response = await apiClient<ApiResponse<{ success: boolean }>>(
    "/notifications/read-all",
    { method: "PATCH" },
  );

  return response.data;
}
