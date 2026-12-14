"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getWorkOrders } from "@/api/work-order.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type { WorkOrderListParams } from "@/types";

export function useWorkOrders(params: WorkOrderListParams) {
  return useQuery({
    queryKey: queryKeys.workOrders.list(params as Record<string, unknown>),
    queryFn: () => getWorkOrders(params),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
