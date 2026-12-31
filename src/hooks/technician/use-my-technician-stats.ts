"use client";

import { useQuery } from "@tanstack/react-query";
import { getMyTechnicianStats } from "@/api/technician.api";
import { queryKeys } from "@/hooks/query-keys";
import { getApiStatusCode } from "@/lib/apiError";

export function useMyTechnicianStats() {
  return useQuery({
    queryKey: queryKeys.technicians.myStats(),
    queryFn: getMyTechnicianStats,
    staleTime: 30_000,
    retry: (failureCount, error) => {
      const status = getApiStatusCode(error);
      if (status && status < 500) return false;
      return failureCount < 1;
    },
  });
}
