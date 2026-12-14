"use client";

import { useQuery } from "@tanstack/react-query";
import { getAvailableTechnicians } from "@/api/technician.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";

export function useAvailableTechnicians(workOrderId: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.availableTechnicians(workOrderId),
    queryFn: () => getAvailableTechnicians(workOrderId),
    enabled: Boolean(workOrderId) && enabled,
    staleTime: 15_000,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
