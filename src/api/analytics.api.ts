import apiClient from "@/lib/apiClient";
import type {
  AnalyticsSummary,
  ApiResponse,
  RevenueAnalytics,
  TechnicianPerformance,
  WorkOrderAnalytics,
} from "@/types";

/** `GET /analytics/summary` — shape depends on the signed-in account's role. */
export async function getAnalyticsSummary<
  T extends AnalyticsSummary = AnalyticsSummary,
>(): Promise<T> {
  const response = await apiClient<ApiResponse<T>>("/analytics/summary", {
    method: "GET",
  });

  return response.data;
}

/** `GET /analytics/work-orders` — MANAGER and ADMIN. */
export async function getWorkOrderAnalytics(): Promise<WorkOrderAnalytics> {
  const response = await apiClient<ApiResponse<WorkOrderAnalytics>>(
    "/analytics/work-orders",
    { method: "GET" },
  );

  return response.data;
}

/** `GET /analytics/revenue` — ADMIN only. */
export async function getRevenueAnalytics(): Promise<RevenueAnalytics> {
  const response = await apiClient<ApiResponse<RevenueAnalytics>>(
    "/analytics/revenue",
    { method: "GET" },
  );

  return response.data;
}

/** `GET /analytics/technician-performance` — ADMIN only. */
export async function getTechnicianPerformance(): Promise<
  TechnicianPerformance[]
> {
  const response = await apiClient<ApiResponse<TechnicianPerformance[]>>(
    "/analytics/technician-performance",
    { method: "GET" },
  );

  return response.data;
}
