"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getAnalyticsSummary,
  getRevenueAnalytics,
  getTechnicianPerformance,
  getWorkOrderAnalytics,
} from "@/api/analytics.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type {
  AnalyticsSummary,
  RevenueAnalytics,
  TechnicianPerformance,
  WorkOrderAnalytics,
} from "@/types";

const ANALYTICS_STALE_TIME = 60_000;

function analyticsRetry(failureCount: number, error: Error) {
  const status = getApiStatusCode(error);
  if (status && status < 500) return false;
  return failureCount < 1;
}

/** `GET /analytics/summary` — role-specific counters for any signed-in user. */
export function useSummaryAnalytics<
  T extends AnalyticsSummary = AnalyticsSummary,
>(options: { enabled?: boolean } = {}) {
  return useQuery<T>({
    queryKey: queryKeys.analytics.summary(),
    queryFn: () => getAnalyticsSummary<T>(),
    staleTime: ANALYTICS_STALE_TIME,
    enabled: options.enabled ?? true,
    retry: analyticsRetry,
  });
}

/** `GET /analytics/work-orders` — mount only for MANAGER or ADMIN. */
export function useWorkOrderAnalytics(options: { enabled?: boolean } = {}) {
  return useQuery<WorkOrderAnalytics>({
    queryKey: queryKeys.analytics.workOrders(),
    queryFn: getWorkOrderAnalytics,
    staleTime: ANALYTICS_STALE_TIME,
    enabled: options.enabled ?? true,
    retry: analyticsRetry,
  });
}

/** `GET /analytics/revenue` — mount only for ADMIN. */
export function useRevenueAnalytics(options: { enabled?: boolean } = {}) {
  return useQuery<RevenueAnalytics>({
    queryKey: queryKeys.analytics.revenue(),
    queryFn: getRevenueAnalytics,
    staleTime: ANALYTICS_STALE_TIME,
    enabled: options.enabled ?? true,
    retry: analyticsRetry,
  });
}

/** `GET /analytics/technician-performance` — mount only for ADMIN. */
export function useTechnicianPerformance(options: { enabled?: boolean } = {}) {
  return useQuery<TechnicianPerformance[]>({
    queryKey: queryKeys.analytics.technicianPerformance(),
    queryFn: getTechnicianPerformance,
    staleTime: ANALYTICS_STALE_TIME,
    enabled: options.enabled ?? true,
    retry: analyticsRetry,
  });
}
