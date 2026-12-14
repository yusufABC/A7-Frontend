"use client";

import { useQuery } from "@tanstack/react-query";
import { getWorkOrderById } from "@/api/work-order.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";

export function useWorkOrder(id: string) {
  return useQuery({
    queryKey: queryKeys.workOrders.detail(id),
    queryFn: () => getWorkOrderById(id),
    enabled: Boolean(id),
    staleTime: 15_000,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
