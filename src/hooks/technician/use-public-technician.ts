"use client";

import { useQuery } from "@tanstack/react-query";
import { getPublicTechnician } from "@/api/technician.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";

/**
 * Public technician profile. The endpoint only exposes active, non-deleted
 * profiles, so a 404 is final and is not retried.
 */
export function usePublicTechnician(id: string) {
  return useQuery({
    queryKey: queryKeys.technicians.public(id),
    queryFn: () => getPublicTechnician(id),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
