"use client";

import { useQuery } from "@tanstack/react-query";
import { getServiceById } from "@/api/service.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";

/**
 * Public service detail. A 404 is a real answer (inactive or removed), so it is
 * not retried — the page renders a not-found card instead.
 */
export function useService(id: string) {
  return useQuery({
    queryKey: queryKeys.services.detail(id),
    queryFn: () => getServiceById(id),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
