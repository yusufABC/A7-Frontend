"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getServiceRequests } from "@/api/service-request.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";
import type { ServiceRequestListParams } from "@/types";

/**
 * Paged request list. `keepPreviousData` keeps the current page on screen while
 * the next one loads, so paging and filtering do not flash an empty table.
 */
export function useServiceRequests(params: ServiceRequestListParams) {
  return useQuery({
    queryKey: queryKeys.serviceRequests.list(params as Record<string, unknown>),
    queryFn: () => getServiceRequests(params),
    placeholderData: keepPreviousData,
    staleTime: 15 * 1000,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
