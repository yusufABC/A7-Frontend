"use client";

import { useQuery } from "@tanstack/react-query";
import { getServiceRequestById } from "@/api/service-request.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";

/**
 * Request detail. 403/404 are real answers (another customer's request, or a
 * removed one), so they are not retried; the page renders the matching state.
 */
export function useServiceRequest(id: string) {
  return useQuery({
    queryKey: queryKeys.serviceRequests.detail(id),
    queryFn: () => getServiceRequestById(id),
    enabled: Boolean(id),
    staleTime: 15 * 1000,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
